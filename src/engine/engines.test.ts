import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialEngineState, executeDockerCommand } from './dockerSimulator';
import {
  analyzeDockerfile,
  CACHED_SINGLE_STAGE_DOCKERFILE,
  MULTISTAGE_DOCKERFILE,
  UNOPTIMIZED_DOCKERFILE,
} from './dockerfileAnalyzer';
import {
  calculateCourseProgress,
  searchCourseContent,
  validateCommandDrill,
} from './courseProgress';
import type { CourseModule, PracticeQuestion } from '../types/course';

test('dockerSimulator runs, inspects, stops, and removes a new container', () => {
  const initial = createInitialEngineState();
  const runRes = executeDockerCommand(
    initial,
    'docker run -d -p 8081:80 --name api-edge --network app-net -v edge-vol:/data nginx:alpine'
  );
  assert.equal(runRes.isError, undefined);
  assert.equal(runRes.nextState.containers.some((c) => c.name === 'api-edge'), true);
  assert.equal(runRes.nextState.volumes.some((v) => v.name === 'edge-vol'), true);

  // Removing a running container without -f must fail
  const badRm = executeDockerCommand(runRes.nextState, 'docker rm api-edge');
  assert.equal(badRm.isError, true);

  // Stopping then removing succeeds
  const stopRes = executeDockerCommand(runRes.nextState, 'docker stop api-edge');
  assert.equal(stopRes.nextState.containers.find((c) => c.name === 'api-edge')?.status, 'exited');
  const rmRes = executeDockerCommand(stopRes.nextState, 'docker rm api-edge');
  assert.equal(rmRes.isError, undefined);
  assert.equal(rmRes.nextState.containers.some((c) => c.name === 'api-edge'), false);
});

test('dockerSimulator rejects unknown networks and duplicate container names', () => {
  const initial = createInitialEngineState();
  const missingNet = executeDockerCommand(
    initial,
    'docker run -d --network ghost-net nginx:alpine'
  );
  assert.equal(missingNet.isError, true);

  const dupName = executeDockerCommand(
    initial,
    'docker run -d --name frontend-nginx nginx:alpine'
  );
  assert.equal(dupName.isError, true);
});

test('dockerSimulator handles compose up and down cleanly', () => {
  const initial = createInitialEngineState();
  const upRes = executeDockerCommand(initial, 'docker compose up -d');
  assert.equal(upRes.nextState.containers.some((c) => c.name === 'compose-api'), true);
  assert.equal(upRes.nextState.containers.some((c) => c.name === 'compose-redis'), true);

  const downRes = executeDockerCommand(upRes.nextState, 'docker compose down');
  assert.equal(downRes.nextState.containers.some((c) => c.name === 'compose-api'), false);
});

test('dockerfileAnalyzer shows cache preservation and multi-stage size savings', () => {
  const unopt = analyzeDockerfile(UNOPTIMIZED_DOCKERFILE, 'source');
  const cached = analyzeDockerfile(CACHED_SINGLE_STAGE_DOCKERFILE, 'source');
  const multi = analyzeDockerfile(MULTISTAGE_DOCKERFILE, 'source');

  // Unoptimized rebuilds npm install on source change -> much slower than cached
  assert.ok(unopt.totalBuildSec > cached.totalBuildSec * 3);
  // Multi-stage image drops devDependencies -> much smaller than single stage
  assert.ok(multi.finalImageSizeMB < cached.finalImageSizeMB);
  assert.ok(multi.finalImageSizeMB < unopt.finalImageSizeMB / 4);
  // Multi-stage passes all 4 best-practice checks
  assert.equal(multi.findings.every((f) => f.severity === 'pass'), true);
});

test('courseProgress calculates completion percentages and validates command drills', () => {
  const mockModules: CourseModule[] = [
    {
      id: 'm1',
      index: '01',
      title: 'Foundations',
      folderColor: '#3B82F6',
      summary: 'Core concepts',
      difficulty: 'Beginner',
      lessons: [
        {
          id: 'l1',
          moduleId: 'm1',
          lessonNumberInModule: 1,
          title: 'How docker run Works',
          subtitle: 'Follow CLI to runc',
          durationMin: 10,
          difficulty: 'Beginner',
          officialDocRef: 'docs.docker.com',
          learningObjectives: ['Understand dockerd'],
          steps: [],
        },
        {
          id: 'l2',
          moduleId: 'm1',
          lessonNumberInModule: 2,
          title: 'Containers vs VMs',
          subtitle: 'Shared kernel',
          durationMin: 8,
          difficulty: 'Beginner',
          officialDocRef: 'docs.docker.com',
          learningObjectives: ['Compare kernel isolation'],
          steps: [],
        },
      ],
    },
  ];

  const progress = calculateCourseProgress(mockModules, ['l1']);
  assert.equal(progress.completedCount, 1);
  assert.equal(progress.totalLessons, 2);
  assert.equal(progress.percentComplete, 50);

  const hits = searchCourseContent('docker run', mockModules, []);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].lessonId, 'l1');

  const drill: PracticeQuestion = {
    id: 'q1',
    moduleId: 'm1',
    difficulty: 'Beginner',
    type: 'command-drill',
    prompt: 'Run nginx detached on port 8080',
    acceptedPatterns: ['docker run', '-d|--detach', '-p 8080:80|--publish 8080:80', 'nginx'],
    explanation: 'Use -d and -p 8080:80.',
    docRef: 'docs.docker.com',
  };
  assert.equal(validateCommandDrill(drill, 'docker run -d -p 8080:80 nginx:alpine'), true);
  assert.equal(validateCommandDrill(drill, 'docker run nginx'), false);
});

test('dockerSimulator supports create, pause/unpause, rename, diff, cp, save/load, export/import, events, prune, macvlan, and scout/trivy', () => {
  let state = createInitialEngineState();

  // docker create -> Created state, then start
  const created = executeDockerCommand(
    state,
    'docker create --name draft-web --restart=unless-stopped --memory=1g --memory-reservation=512m --cpu-shares=512 nginx:alpine'
  );
  assert.equal(created.isError, undefined);
  assert.equal(created.nextState.containers.find((c) => c.name === 'draft-web')?.status, 'created');
  assert.equal(created.nextState.containers.find((c) => c.name === 'draft-web')?.restartPolicy, 'unless-stopped');
  state = created.nextState;

  const started = executeDockerCommand(state, 'docker start draft-web');
  assert.equal(started.nextState.containers.find((c) => c.name === 'draft-web')?.status, 'running');
  state = started.nextState;

  // pause & unpause
  const paused = executeDockerCommand(state, 'docker pause draft-web');
  assert.equal(paused.nextState.containers.find((c) => c.name === 'draft-web')?.status, 'paused');
  const unpaused = executeDockerCommand(paused.nextState, 'docker unpause draft-web');
  assert.equal(unpaused.nextState.containers.find((c) => c.name === 'draft-web')?.status, 'running');
  state = unpaused.nextState;

  // rename, diff, cp, kill
  const renamed = executeDockerCommand(state, 'docker rename draft-web prod-web');
  assert.equal(renamed.nextState.containers.some((c) => c.name === 'prod-web'), true);
  state = renamed.nextState;

  const diffRes = executeDockerCommand(state, 'docker diff prod-web');
  assert.match(diffRes.output, /A \/var\/log/);

  const cpRes = executeDockerCommand(state, 'docker cp prod-web:/etc/nginx/nginx.conf ./nginx.conf');
  assert.equal(cpRes.isError, undefined);

  const killed = executeDockerCommand(state, 'docker kill prod-web');
  assert.equal(killed.nextState.containers.find((c) => c.name === 'prod-web')?.status, 'exited');
  state = killed.nextState;

  // ps -aq --filter status=exited & system prune
  const quietExited = executeDockerCommand(state, 'docker ps -aq --filter status=exited');
  assert.ok(quietExited.output.trim().length >= 12);

  const pruned = executeDockerCommand(state, 'docker system prune');
  assert.equal(pruned.nextState.containers.some((c) => c.name === 'prod-web'), false);
  state = pruned.nextState;

  // save/load & export/import
  const saved = executeDockerCommand(state, 'docker save -o nginx.tar nginx:alpine');
  assert.match(saved.output, /layers \+ full metadata/);
  const loaded = executeDockerCommand(saved.nextState, 'docker load -i nginx.tar');
  assert.match(loaded.output, /Loaded image/);
  const exported = executeDockerCommand(loaded.nextState, 'docker export frontend-nginx > web.tar');
  assert.match(exported.output, /1 flattened tar archive/);
  const imported = executeDockerCommand(exported.nextState, 'docker import web.tar web-flat:1.0');
  assert.equal(imported.nextState.images.some((i) => i.repository === 'web-flat' && i.layers === 1), true);
  state = imported.nextState;

  // macvlan network, events, scout, trivy
  const macvlan = executeDockerCommand(state, 'docker network create -d macvlan lan-net');
  assert.equal(macvlan.nextState.networks.find((n) => n.name === 'lan-net')?.driver, 'macvlan');

  const eventsRes = executeDockerCommand(macvlan.nextState, 'docker events');
  assert.match(eventsRes.output, /network create lan-net/);

  const scoutRes = executeDockerCommand(macvlan.nextState, 'docker scout cves nginx:alpine');
  assert.match(scoutRes.output, /Docker Scout CVE report/);

  const trivyRes = executeDockerCommand(macvlan.nextState, 'trivy image --severity HIGH,CRITICAL nginx:alpine');
  assert.match(trivyRes.output, /PASSED CI\/CD severity gate/);
});

test('readingMode provides simple 10th-grade explanations with examples for every lesson step and reverts cleanly to technical', async () => {
  const { COURSE_MODULES } = await import('../data/curriculum');
  const { SIMPLE_EXPLANATIONS } = await import('../data/simpleExplanations');
  const { resolveStepCopy } = await import('./readingMode');

  const allLessons = COURSE_MODULES.flatMap((m) => m.lessons);
  const allSteps = allLessons.flatMap((l) => l.steps);
  assert.equal(allLessons.length, 27);
  assert.ok(allSteps.length >= 60);

  for (const step of allSteps) {
    assert.ok(
      SIMPLE_EXPLANATIONS[step.id],
      `Missing simple explanation for step "${step.id}"`
    );
    const simpleCopy = resolveStepCopy(step, 'simple');
    const techCopy = resolveStepCopy(step, 'technical');
    assert.ok(simpleCopy.exampleBody && simpleCopy.exampleBody.length > 20);
    assert.equal(techCopy.title, step.title);
    assert.equal(techCopy.exampleBody, undefined);
  }
});

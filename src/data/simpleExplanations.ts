export interface SimpleStepCopy {
  title: string;
  paragraphs: string[];
  exampleTitle: string;
  exampleBody: string;
  calloutTitle: string;
  calloutBody: string;
}

/**
 * Plain-language, 10th-grade-friendly explanations with everyday real-world analogies
 * for every step across all 8 modules / 24 lessons.
 */
export const SIMPLE_EXPLANATIONS: Record<string, SimpleStepCopy> = {
  // ── Module 01: Foundations ──────────────────────────────────────────
  'cli-command': {
    title: 'You type one command — like placing an order at a counter',
    paragraphs: [
      'When you type "docker run" in your terminal, the terminal itself does not build or run the app. Think of the Docker CLI as the cashier taking your order.',
      'It writes your instructions down neatly and hands the order slip through a private hallway (called docker.sock) to the kitchen manager inside your computer: the Docker daemon (dockerd).',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Imagine walking up to a burger counter and saying "1 veggie burger, table 8080, name: web." You do not walk into the kitchen yourself — the cashier sends your order straight to the kitchen manager.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Docker has two parts: the CLI (you talking) and the Daemon (the worker doing the job in the background).',
  },
  'pull-registry': {
    title: 'Docker checks if the recipe box is already on your laptop',
    paragraphs: [
      'Before starting the app (nginx), Docker looks inside your computer to see if you already downloaded it. If not, it grabs it automatically from Docker Hub — like an App Store for ready-to-run software.',
      'Instead of downloading one giant file, Docker downloads small building blocks (layers). If another app already uses the same base block, Docker skips downloading it again!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'If you already bought a LEGO baseplate for your first spaceship, you do not need to buy a second baseplate when you build a second set — you only download the new pieces.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Docker Hub is a free online library of ready-made app packages. Downloading them once lets you reuse them forever.',
  },
  'containerd-handoff': {
    title: 'The manager hands the job to specialists who set up a clean room',
    paragraphs: [
      'Now dockerd passes the downloaded pieces to two focused helpers: containerd (which unpacks the app) and runc (which asks Linux to create a private, isolated room for it).',
      'Once the app starts running inside that room, runc steps away so almost zero extra memory is wasted.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A school principal (dockerd) asks the lab coordinator (containerd) to unlock Science Room B (runc) for your experiment. Once your experiment begins, the coordinator leaves you to work.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Docker breaks the work into small, reliable specialists (dockerd -> containerd -> runc) instead of one giant messy program.',
  },
  'overlay-mount': {
    title: 'The app gets read-only files plus a blank notepad on top',
    paragraphs: [
      'Inside the container, Docker stacks the original app files (which cannot be edited) underneath a fresh, empty writable sheet on top.',
      'To the app, it feels like a normal hard drive. Any new file it creates goes onto its own private top sheet — so ten containers can share the same original files safely!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Picture placing a clear plastic sheet over a printed textbook page. You can write answers on the plastic sheet with a marker without ever ruining the library textbook underneath.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Sharing the original read-only files is why starting a container takes less than 1 second and uses almost no extra disk space.',
  },
  'network-and-live': {
    title: 'Docker plugs in a virtual cable so your browser can visit the app',
    paragraphs: [
      'Because you typed "-p 8080:80", Docker connects a virtual network cable between your laptop and the container. Anything sent to port 8080 on your laptop goes straight to port 80 inside the container.',
      'Now your website is live at localhost:8080, running at full native speed directly on your computer’s CPU!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of "-p 8080:80" like an office receptionist: visitors knock on front door #8080, and the receptionist forwards them straight to Room #80 inside the building.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'A container is just a normal program running in its own private room with its own virtual network cable.',
  },
  'recap-run': {
    title: 'The whole journey in 5 easy steps',
    paragraphs: [
      'Every time you run "docker run", five clean things happen in under a second: your CLI sends the order -> dockerd fetches missing blocks -> containerd & runc build the private room -> Overlay2 gives it files -> a virtual cable connects your browser.',
      'Once you picture these 5 helpers, Docker stops feeling like magic and starts making total sense.',
    ],
    exampleTitle: 'Try it yourself',
    exampleBody:
      'Click "CLI Lab" at the top of the page and run "docker run -d -p 8081:80 --name demo nginx:alpine" to watch a container appear live on the diagram.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'CLI asks -> Daemon fetches -> Runtime isolates -> Files stack -> Network connects.',
  },

  'vm-stack': {
    title: 'Virtual Machines build an entire separate computer for every app',
    paragraphs: [
      'Before Docker, people ran Virtual Machines (VMs). Each VM boots a complete second operating system (like a whole copy of Windows or Ubuntu) inside your computer.',
      'That keeps apps very separate, but booting a whole second OS eats gigabytes of RAM and takes 30 to 60 seconds every time.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Running 3 VMs is like building 3 separate standalone houses — each house needs its own roof, plumbing, water heater, and electrical grid even if only one person lives inside.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'VMs are heavy and slow to start because every single VM carries a full operating system inside it.',
  },
  'shared-kernel': {
    title: 'Containers share one operating system core — like apartments',
    paragraphs: [
      'Containers skip the duplicate operating systems. Every container shares the single Linux engine (kernel) already running on the host computer, and packs ONLY your app plus its tiny libraries.',
      'Because there is no second OS to boot, containers launch in under a second and use a tiny fraction of your RAM.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Containers are like apartments in one building: everyone shares the building’s plumbing and electricity (the Linux kernel), while each apartment still has its own locked door and furniture.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Shared kernel = super fast startup and tiny memory usage.',
  },
  'density-comparison': {
    title: 'Fit 5x to 10x more apps on the exact same computer',
    paragraphs: [
      'Because containers do not waste RAM on extra operating systems, one cloud server can comfortably run dozens of apps where it could previously only hold three VMs.',
      'Plus, the exact same container package runs identically on your laptop, your friend’s laptop, and a huge cloud server — ending "it worked on my machine!" forever.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Shipping containers revolutionized real-world cargo because one standard steel box fits onto ships, trains, and trucks without repacking what is inside. Docker does the exact same thing for software.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Build once, run anywhere — on any laptop or cloud server with zero setup headaches.',
  },
  'security-tradeoff': {
    title: 'When should you still use VMs alongside containers?',
    paragraphs: [
      'Because containers share one OS core, a rare bug in that core could affect neighboring containers. If you run untrusted code written by strangers on the internet, adding a VM or microVM adds an extra steel wall.',
      'In real companies, teams actually combine BOTH: they rent cloud VMs for strong outer walls, and run Docker containers inside them for speed.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'An apartment building (containers) inside a gated neighborhood (cloud VM) gives you both convenience and extra security.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'VMs and containers are teammates, not rivals — most production systems run containers inside cloud VMs.',
  },

  'pid1-alive': {
    title: 'A container stays awake only while its main app is running',
    paragraphs: [
      'New learners are often surprised when "docker run alpine" stops in 0.1 seconds. That is not a crash! A container is simply a wrapper around ONE main task (called PID 1).',
      'As soon as that main task finishes its job, Docker shuts the room down automatically.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of a movie theater room: the lights stay off and the room stays active while the movie (PID 1) is playing. The moment the credits end, everyone walks out and the room closes.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Web servers stay running because they wait for visitors forever. Short scripts finish and close the container right away.',
  },
  'inspect-exec': {
    title: 'Peek inside a running container without restarting it',
    paragraphs: [
      'You do not need to log in with SSH to see what your app is doing. "docker logs -f" shows everything your app prints out in real time.',
      'Need to poke around inside? "docker exec -it api sh" opens a temporary command window inside the running container — and closing that window does NOT stop your app!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      '"docker logs" is like watching the security camera monitor outside a room. "docker exec" is like stepping into the room for a minute to check a wire, then walking back out while the machine keeps humming.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use "docker logs" to read messages and "docker exec -it" to run quick checks inside a live container.',
  },
  'graceful-stop': {
    title: 'docker stop asks politely first, then pulls the plug after 10 seconds',
    paragraphs: [
      'When you run "docker stop", Docker sends a polite notice (SIGTERM) saying: "Hey, please finish saving your work and shut down."',
      'If the app ignores that polite notice for 10 seconds, Docker sends a forced power-off (SIGKILL) to stop it immediately.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'It is just like closing a library: at 8:50 PM the librarian announces "Closing in 10 minutes, finish checking out your books" (SIGTERM). At 9:00 PM the lights turn off (SIGKILL).',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Graceful stops protect users from broken uploads and half-saved database rows.',
  },
  'remove-cleanup': {
    title: 'Stopped containers still sit on your shelf until you delete them',
    paragraphs: [
      'Stopping a container turns it off, but its name and scratch files still stay on your hard drive so you can inspect them or turn it back on later.',
      'Run "docker rm" to throw away a stopped container, or add "--rm" when running a quick test so Docker cleans it up automatically the second it finishes.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Stopping a blender does not put it away in the cabinet — it still takes up counter space until you clean it up ("docker rm").',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use "docker ps -a" to see stopped containers and "--rm" for one-time commands.',
  },

  // ── Module 02: Images & Dockerfiles ─────────────────────────────────
  'layer-stack': {
    title: 'An image is built like a stack of clear Lego plates',
    paragraphs: [
      'Every Docker image is a neat stack of read-only layers — base Linux at the bottom, Node or Python in the middle, and your app code on top.',
      'Because each layer has a unique fingerprint, if five of your projects all use Node 22, your laptop stores Node 22 only ONCE and shares it across all five.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of a layered cake recipe where the bottom sponge stays the same and you only swap the frosting on top for different flavors.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Images are read-only blueprints made of reusable layers.',
  },
  'merged-view': {
    title: 'Docker blends all layers into one seamless folder view',
    paragraphs: [
      'When you start a container, Linux stacks all the read-only blueprint layers together with one blank writable sheet on top so your app sees one normal folder tree (/).',
      'Reading a file looks down through the stack; creating a new file writes straight to the blank top sheet.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Imagine laying three transparent drawing sheets on top of each other (sky, trees, characters) and putting a blank sheet on top where you draw today’s clouds. Looking straight down, it looks like one single painting.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Overlay2 creates the illusion of a private hard drive for every container with almost zero copied bytes.',
  },
  'copy-on-write': {
    title: 'Editing a blueprint file makes a private copy first',
    paragraphs: [
      'What happens if your running container tries to edit a settings file that lives in a read-only bottom layer? Docker never changes the bottom layer.',
      'Instead, it quickly copies that one file up to the container’s private top sheet and edits the copy there. That trick is called Copy-on-Write.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Want to highlight a page from a school library book? You photocopy that one page first and highlight your photocopy so the original book stays clean for the next student.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Copy-on-Write keeps images safe, but avoid putting huge frequently-edited databases inside this layer — use Volumes instead.',
  },
  'whiteout-gotcha': {
    title: 'Deleting a file in a later step hides it — it does not shrink the image',
    paragraphs: [
      'Because old image layers are permanently locked, downloading a big 200 MB file in Step 2 and deleting it in Step 3 does NOT free up those 200 MB! Step 3 just puts a "hide" sticker over it.',
      'Always download, unpack, and delete temporary installers inside the SAME single RUN command using "&&".',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Putting a heavy brick in your backpack, zipping the pocket shut forever, and taping a note on the outside saying "no brick here" still leaves your backpack heavy! Remove the brick before zipping.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Combine install + cleanup inside one RUN line with && to keep images slim.',
  },
  'from-workdir': {
    title: 'Pick a small, exact base image and set your workspace folder',
    paragraphs: [
      'Every Dockerfile starts with FROM — choosing the starter box your app builds on. Always pick a specific version like "node:22-alpine" instead of "node:latest" so your build never breaks unexpectedly next month.',
      'WORKDIR /app tells Docker: "Step inside the /app folder and do all the next commands there."',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Writing "node:latest" in a recipe is like writing "use whatever milk is in the store today." Writing "node:22-alpine" guarantees you get the exact same result every single time.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Pin exact versions (-alpine or -slim) for smaller, safer, repeatable builds.',
  },
  'copy-vs-run': {
    title: 'COPY brings your files in; RUN installs packages while building',
    paragraphs: [
      'COPY grabs files from your project folder and puts them inside the image. RUN executes setup commands (like "npm ci") during the build so all dependencies are already installed before anyone starts the container.',
      'Remember the big difference: RUN happens ONCE when building the box; CMD happens EVERY TIME you open the box.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Packing a lunchbox: COPY puts the bread and veggies in, RUN makes the sandwich at home in the morning, and CMD is eating the sandwich at school at noon.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Do heavy installs during build time (RUN) so starting your container stays instant.',
  },
  'entrypoint-cmd': {
    title: 'Tell Docker the exact command to launch when the container starts',
    paragraphs: [
      'Write CMD as a neat bracket list — ["node", "dist/server.js"] — instead of plain text. That tells Docker to start Node directly without a middleman shell getting in the way.',
      'Add USER node right above CMD so your app runs as a regular user rather than an all-powerful admin.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Using bracket form is like handing the microphone directly to the lead singer instead of having someone else repeat every word.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Bracket form (exec form) + non-root USER = cleaner shutdowns and better security.',
  },
  'cache-bust-trap': {
    title: 'Why changing 1 line of code can accidentally cause a 30-second rebuild',
    paragraphs: [
      'Docker remembers previous build steps so it does not repeat work. Think of it like dominoes: if domino #3 changes, domino #4 and #5 MUST also be redone.',
      'If you put "COPY . ." BEFORE "RUN npm install", fixing a single spelling typo in your homepage forces Docker to re-download all your npm libraries from scratch!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Imagine baking a cake where you wash all the dishes and re-buy all the flour every single time you want to change the message written in icing on top.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Put things that rarely change at the top of your Dockerfile, and your app code near the bottom.',
  },
  'split-deps': {
    title: 'The simple trick: copy package.json first, install, then copy code',
    paragraphs: [
      'Split your COPY into two steps! First copy ONLY package.json and run "npm ci". After that, copy your src/ code folder.',
      'Now when you edit your code, Docker sees package.json did NOT change — so it skips the slow 20-second install in 0.05 seconds!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'You only go grocery shopping when your shopping list (package.json) changes — not every time you cook dinner.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Copy dependency lists before source code to make everyday rebuilds 6x faster.',
  },
  'dockerignore-cache-mounts': {
    title: 'Use .dockerignore so junk files never enter your build',
    paragraphs: [
      'Just like .gitignore hides files from Git, a .dockerignore file tells Docker to ignore huge folders like node_modules, .git, and secret .env files when building.',
      'That keeps builds fast and stops you from accidentally baking private passwords into an image.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Before packing a suitcase for a trip, you leave your laundry basket and diary at home — only pack what you actually need for the trip.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Always add node_modules, .git, dist, and .env* to .dockerignore.',
  },
  'bloated-single': {
    title: 'Problem: single-stage images pack all the messy construction tools too',
    paragraphs: [
      'Building a modern app needs compilers, test tools, and hundreds of megabytes of helper libraries. If you do everything in one stage, all those heavy tools stay trapped inside your final production image.',
      'Your tiny 6 MB app ends up trapped inside a massive 945 MB box!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'It is like buying a wooden chair and having the carpenter ship you the chainsaw, sawdust, workbench, and toolbox glued to the bottom of the chair.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'You need heavy tools to BUILD software, but you do not need them just to RUN it.',
  },
  'builder-to-runtime': {
    title: 'Solution: build in Room 1, then move only the finished app to Room 2',
    paragraphs: [
      'A Multi-Stage Dockerfile uses two FROM lines. Stage 1 ("builder") installs compilers and builds your finished files.',
      'Stage 2 ("runtime") starts with a clean, tiny base image and uses "COPY --from=builder" to grab ONLY the finished app. All the messy build tools are thrown away — shrinking the image by ~85%!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'You bake a birthday cake in a messy kitchen (builder stage), then place ONLY the finished cake into a clean bakery box (runtime stage) to deliver it.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Multi-stage builds make production images dramatically smaller, faster to deploy, and much harder to hack.',
  },
  'target-builds': {
    title: 'Stop at any stage for local testing or final shipping',
    paragraphs: [
      'With "--target builder", you can tell Docker to build only up to your testing/dev stage during homework or CI checks, without wasting time on final packaging.',
      'Modern BuildKit is even smart enough to run independent stages in parallel at the same time.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A car factory can pull a prototype right off the test track ("--target builder") before sending it through the final paint booth ("--target runtime").',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'One clean Dockerfile can power local dev, automated testing, and tiny production releases.',
  },

  // ── Module 03: Data & Storage ───────────────────────────────────────
  'ephemeral-trap': {
    title: 'Warning: files saved inside a container disappear when you delete it',
    paragraphs: [
      'Containers are meant to be easy to delete and replace whenever you upgrade an app. If your database saves user accounts inside the container’s own temporary sheet, deleting the old container wipes every user account!',
      'Never store important data solely inside a container’s default writable layer.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Writing your essay on a classroom whiteboard works while class is in session — until the janitor wipes the board clean after school.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Containers are temporary; your data must live in permanent storage outside the container.',
  },
  'bypass-unionfs': {
    title: 'Attach a Docker Volume so your data outlives every upgrade',
    paragraphs: [
      'A Docker Volume is a safe, permanent storage folder outside the container that plugs straight into the container at a path like /var/lib/postgresql/data.',
      'Now you can delete Postgres 16, start Postgres 17, plug in the same volume, and every single row of data is still waiting safely — at full native hard-drive speed!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of a USB flash drive or game memory card: even if you buy a brand-new console (new container), plugging in your memory card (Volume) brings back all your saved games.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Volumes keep data safe across container upgrades AND run much faster for databases.',
  },
  'named-volumes': {
    title: 'Named Volumes: let Docker manage permanent storage for you',
    paragraphs: [
      'When you create a Named Volume (like "pgdata"), Docker chooses the safe storage folder automatically and works identically on Windows, Mac, and Linux.',
      'You can even plug the same named volume into a second tiny backup container (read-only) to zip up your database safely.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A Named Volume is like a bank safety deposit box labeled "pgdata" — you do not care which shelf inside the vault it sits on; you just ask for "pgdata" by name.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use Named Volumes for every database, uploaded file store, or production state.',
  },
  'bind-mounts': {
    title: 'Bind Mounts: live-link a folder from your laptop right into the container',
    paragraphs: [
      'A Bind Mount connects a specific folder on your computer straight into the container. Save a code edit in VS Code and the app inside Docker sees it instantly!',
      'Add ":ro" (read-only) when sharing config files so the container can read them but can never accidentally overwrite files on your laptop.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of a glass window between your desk and the container: whatever document you place on your desk is immediately visible inside.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Named Volumes = databases & production. Bind Mounts = live coding on your laptop.',
  },
  'tmpfs-ram': {
    title: 'tmpfs: super-fast RAM scratchpad that vanishes on stop',
    paragraphs: [
      'Sometimes an app needs temporary scratch space (like /tmp or a temporary secret key) that should NEVER be saved onto a physical hard drive.',
      'A tmpfs mount lives 100% inside fast computer memory (RAM). The moment the container stops, it vanishes cleanly with zero trace on disk.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Doing quick mental math on a chalk slate you immediately erase — fast, private, and leaves no paper trail behind.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use tmpfs for temporary secrets and /tmp folders inside locked read-only containers.',
  },
  'storage-decision': {
    title: 'Quick cheat guide: picking the right storage every time',
    paragraphs: [
      'You only need to remember three simple choices for Docker storage, and each has one clear job.',
      'Keep databases in Named Volumes, link live dev code with Bind Mounts, and keep temporary secret scratch files in RAM using tmpfs.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Locker (Named Volume) for textbooks you keep all year, Desk (Bind Mount) for the homework open right now, Scratch Pad (tmpfs) for throwaway calculations.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'DBs -> Named Volume · Local Dev -> Bind Mount · Ephemeral /tmp -> tmpfs.',
  },

  // ── Module 04: Networking ───────────────────────────────────────────
  'default-bridge-limit': {
    title: 'Why containers on the default network cannot find each other by name',
    paragraphs: [
      'If you run two containers without creating a network, Docker puts them on its old default bridge. They get random IP numbers (like 172.17.0.3) that change every time they restart!',
      'Worse, on the default bridge, your "api" container cannot look up "orders-db" by name — it fails with "host not found."',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Imagine trying to call your friend when their phone number changes every morning and you are not allowed to save their name in your contacts list.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Skip the legacy default bridge whenever two containers need to talk to each other.',
  },
  'custom-bridge-dns': {
    title: 'Create your own bridge network to get automatic name lookup (DNS)',
    paragraphs: [
      'Run "docker network create app-net" and attach both your API and database to it. Docker automatically gives them an internal phonebook (DNS at 127.0.0.11).',
      'Now your API simply connects to "orders-db:5432" by name — even if the database restarts and gets a brand-new IP!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A custom bridge is a private group chat where you just tap "@orders-db" instead of memorizing phone numbers.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'User-defined bridge networks give you free, automatic container-name DNS.',
  },
  'network-segmentation': {
    title: 'Use two separate networks to hide your database from the public web',
    paragraphs: [
      'Put your public web proxy on "frontend-net", your database on "backend-net", and your API on BOTH networks. Now web traffic reaches the API, and the API reaches the database — but the web proxy cannot touch the database directly.',
      'Notice the database does not even need a published port ("-p") — it stays completely invisible to the outside internet!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Customers talk to the bank teller at the front desk (frontend-net), and only the teller has the badge to walk into the back vault room (backend-net).',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Never publish database ports publicly when only your backend containers need to reach them.',
  },
  'expose-vs-publish': {
    title: 'EXPOSE is just a sticky note; -p actually opens the door',
    paragraphs: [
      'Many beginners think writing "EXPOSE 80" in a Dockerfile opens port 80 to their browser. It does NOT — EXPOSE is only a helpful label for teammates.',
      'To actually let browser traffic enter from your host computer, you must pass "-p 8080:80". For private local tools, write "-p 127.0.0.1:5432:5432" so outsiders on your Wi-Fi cannot reach it.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'EXPOSE is writing "Call me on extension 80" on a business card. "-p 8080:80" is actually plugging the phone line into the wall jack.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'EXPOSE = documentation note. -p host:container = real network port forwarding.',
  },
  'packet-return': {
    title: 'How a container safely calls websites on the outside internet',
    paragraphs: [
      'When your app inside Docker calls an external website (like Stripe or GitHub), Docker’s network translator quietly swaps the container’s private 172.x address for your host computer’s real IP address.',
      'When the reply comes back, Linux remembers who asked and routes the answer straight back to the right container.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Just like your home Wi-Fi router lets five family phones share one home internet address without mixing up anyone’s web pages.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Inbound traffic uses DNAT (-p); outbound traffic uses automatic router translation (MASQUERADE).',
  },
  'host-and-none': {
    title: 'Full speed (host mode) vs total Airplane Mode (none mode)',
    paragraphs: [
      'Passing "--network host" lets a Linux container share your computer’s network card directly for maximum raw speed with zero translation.',
      'Passing "--network none" unplugs the container’s internet completely — perfect when running untrusted file converters that should never send data online.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      '"--network none" is literally turning on Airplane Mode for one specific app so it cannot send anything outside your laptop.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use "none" for ultra-safe offline jobs and "bridge" for 95% of everyday apps.',
  },
  'overlay-vxlan': {
    title: 'Overlay networks connect containers across different physical servers',
    paragraphs: [
      'A normal bridge only connects containers living on the same laptop or server. When your company grows to multiple servers, an Overlay network creates an encrypted virtual tunnel between machines.',
      'Containers on Server A and Server B can now talk as if they were plugged into the exact same switch.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of an underground private subway tunnel linking two office buildings across town so employees walk between them without stepping into street traffic.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Single machine -> Bridge network. Multi-server cluster -> Overlay network.',
  },

  // ── Module 05: Docker Compose ───────────────────────────────────────
  'declarative-yaml': {
    title: 'One simple checklist file (compose.yaml) starts your whole app stack',
    paragraphs: [
      'Real apps rarely use just one container — you usually have a website, an API, a cache, and a database. Typing four long "docker run" commands every morning gets exhausting fast.',
      'Docker Compose lets you list all services, ports, and volumes in one clean YAML file and launch everything together with one command: "docker compose up -d".',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Instead of calling five bandmates one by one with separate directions, you post one group calendar invite ("compose.yaml") and everyone shows up ready to play.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Compose automatically creates a shared private network so your services can talk by name ("db", "api") immediately.',
  },
  'compose-up-down': {
    title: 'Start everything with up; stop cleanly with down',
    paragraphs: [
      '"docker compose up -d" is smart: if you only edited the API code, it updates ONLY the API container and leaves your database running untouched.',
      '"docker compose down" stops and cleans up all containers while keeping your database volumes safe. Only add "-v" if you truly want to wipe the database clean.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      '"compose down" is like closing your restaurant for the night while keeping all the food safely in the fridge. Adding "-v" empties out the fridge too!',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use "docker compose up -d" to start/sync and "docker compose down" to clean up safely.',
  },
  'startup-race': {
    title: 'The startup race: why your API crashes if the database is still waking up',
    paragraphs: [
      'Even if you write "depends_on: [db]", Docker only waits for the database container to turn ON — not for Postgres to finish booting up inside.',
      'Because Node or Go starts in 0.2 seconds while Postgres takes 2.5 seconds, your API knocks on port 5432 too early and crashes.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'It is like turning on the oven and immediately shoving a frozen pizza inside 1 second later before the oven has warmed up.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Container "started" does not automatically mean the app inside is "ready" yet.',
  },
  'service-healthy': {
    title: 'Wait for a green "healthy" signal before starting the API',
    paragraphs: [
      'Add a short "healthcheck" command (like pg_isready) to your database service. Then tell your API to wait for "condition: service_healthy".',
      'Now Compose politely waits until Postgres actually answers "I am ready for queries!" before starting your API.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Waiting for the oven’s "Preheated — 400°F!" beep ("service_healthy") before sliding the pizza in.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Pair healthcheck + condition: service_healthy to stop startup crashes forever.',
  },
  'profiles-watch': {
    title: 'Optional dev tools (profiles) and automatic live sync (Watch)',
    paragraphs: [
      'Tag extra helper tools like a visual database viewer with "profiles: [tools]" so they stay turned off during normal runs and only launch when you ask for "--profile tools".',
      'With "docker compose watch", saving a file in your editor automatically syncs it into the container or triggers a rebuild only when packages change.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Profiles are like keeping a raincoat in your closet — you only grab it on rainy days instead of carrying it every single day.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use profiles for optional tools and Compose Watch for effortless hot-reloading.',
  },

  // ── Module 06: Linux Internals ──────────────────────────────────────
  'pid-namespace': {
    title: 'Secret revealed: a container is just a normal program wearing blinders',
    paragraphs: [
      'Linux Namespaces are the secret behind Docker. A PID namespace puts a privacy wall around your app so when it looks around, it thinks it is Process #1 — the only program on the machine.',
      'Yet if you look from the host computer outside the booth, you can see that exact same app running as an ordinary process (like PID 4821)!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of soundproof study booths in a school library: inside Booth 1 you feel completely alone at Desk #1, while the librarian walking outside can see all 20 students at once.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Containers are not tiny virtual computers — they are regular Linux processes with private views.',
  },
  'net-mnt-uts': {
    title: 'Six privacy walls work together to build a complete sandbox',
    paragraphs: [
      'Linux gives each container six separate privacy walls: PID (processes), NET (its own IP address), MNT (its own folders), UTS (its own computer name), IPC (private memory), and USER (safe user IDs).',
      'Combine all six walls and your app genuinely feels like it owns its own dedicated Linux server!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Each student locker has its own lock, number, shelf, and belongings — separate from every other locker even though they share the same hallway.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Namespaces control what a container is allowed to SEE.',
  },
  'noisy-neighbor': {
    title: 'Cgroups put a speed limit and memory cap on every container',
    paragraphs: [
      'Privacy walls stop apps from seeing each other, but what if one buggy app tries to eat 100% of your computer’s RAM? Without limits, it could freeze your entire server!',
      'Linux Cgroups let you set hard caps like "--memory=512m" and "--cpus=1.5". If a buggy app crosses its memory cap, Linux stops ONLY that one container (Exit Code 137) so every other app stays safe.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Setting a 20 GB monthly data limit on each phone in a family plan so one sibling downloading huge games cannot slow down everyone else’s homework.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Namespaces = what you can SEE. Cgroups = how much CPU & RAM you can USE.',
  },
  'oci-stack': {
    title: 'Why Docker split its engine into small modular parts',
    paragraphs: [
      'Years ago, one giant Docker program did everything — so updating Docker restarted every single running container! Docker fixed that by splitting into dockerd, containerd, tiny per-container shims, and runc.',
      'Because each container has its own tiny shim babysitter, you can update or restart dockerd without interrupting live users.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Each classroom has its own teacher (containerd-shim), so the school principal (dockerd) can step out for a meeting without pausing any classes.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Modular OCI design means safer upgrades and open standards shared with Kubernetes.',
  },

  // ── Module 07: Security & Hardening ─────────────────────────────────
  'drop-root': {
    title: 'Rule #1 of Docker safety: do not run your app as the super-admin (root)',
    paragraphs: [
      'By default, programs inside a container run as "root" (UID 0 — all-powerful admin). If a hacker ever finds a bug in your web app, running as root gives them way too much power.',
      'Switching to a normal user ("USER node") and locking the filesystem with "--read-only" stops most attacks dead in their tracks.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'When a friend visits your house, you hand them the Wi-Fi password — not the master key to your parents’ safe.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Always add USER node (or a non-root user) before CMD in production Dockerfiles.',
  },
  'cap-drop-all': {
    title: 'Remove every extra Linux superpower your app does not need',
    paragraphs: [
      'Linux splits super-admin powers into ~40 tiny permissions called "capabilities" (like changing system clocks or editing firewall rules). A normal website needs ZERO of them!',
      'Adding "--cap-drop=ALL" strips away every unneeded superpower, and Docker’s built-in seccomp filter automatically blocks 44+ dangerous kernel commands.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A school hall pass lets you walk to the library — it does not give you permission to pull the fire alarm or drive the school bus.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Drop all capabilities (--cap-drop=ALL) and never use --privileged in production.',
  },
  'buildkit-secrets': {
    title: 'Never bake API keys into a Dockerfile — pass temporary secret mounts',
    paragraphs: [
      'If you pass a password using ENV or ARG inside a Dockerfile, that password gets saved inside the image history forever — anyone with the image can read it!',
      'Instead, use "--mount=type=secret" so Docker briefly lends the key during that one install step, then removes it before saving the image. Also run "docker scout cves" to scan for known security bugs.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Do not write your ATM PIN in permanent marker on the back of your card. Enter it only when needed and leave no permanent copy behind.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Keep secrets out of image layers and scan images with docker scout before shipping.',
  },

  // ── Module 08: Production & CI/CD ───────────────────────────────────
  'graceful-drain': {
    title: 'Finish serving current visitors before shutting down during an update',
    paragraphs: [
      'When you release a new version of your app, Docker sends a polite shutdown signal (SIGTERM). Using bracket form CMD ["node", "server.js"] ensures your app actually hears that signal.',
      'Your server stops accepting brand-new visitors, finishes the 2 or 3 requests already in progress, and exits cleanly — so zero users see an error page!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'At closing time, a grocery store locks the entrance door so new shoppers wait until tomorrow, while letting everyone already in line finish checking out peacefully.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use exec-form CMD, handle SIGTERM, and set restart: unless-stopped for self-healing apps.',
  },
  'log-rotation': {
    title: 'Cap your log files so a noisy app never fills up the entire server disk',
    paragraphs: [
      'By default, Docker saves every single line your app prints into a JSON file with NO size limit! If an error loop prints 1,000 lines per second overnight, your server hard drive fills to 100% and everything crashes.',
      'Adding just two lines ("max-size: 10m" and "max-file: 3") tells Docker to automatically recycle old log files once they reach 30 MB.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of a dashcam in a car: once the memory card fills up, it automatically overwrites the oldest footage instead of stopping the car.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Always enable log rotation, pin images by @sha256 digest, and build multi-arch images with buildx.',
  },
  'complete-roadmap-recap': {
    title: 'You now understand how Docker works from top to bottom!',
    paragraphs: [
      'You started with one simple "docker run" command and traced the entire journey — reusable image layers, fast BuildKit caching, multi-stage builds, safe persistent volumes, private DNS networks, Compose stacks, Linux namespaces/cgroups, security hardening, and production releases.',
      'Now put your skills to the test in the CLI Lab and Practice Arena — and toggle between Easy Mode and Original Technical Mode anytime you want deeper specs.',
    ],
    exampleTitle: 'Your next step',
    exampleBody:
      'Head to the Practice tab to solve 10 real-world debugging challenges, or open CLI Lab to build your own multi-container topology live.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Package cleanly, store state in volumes, connect with custom bridges, run as non-root, and cap your resources.',
  },

  // ── Newly Added Study-Material Steps (Easy Mode) ────────────────────
  'hybrid-cloud-fintech': {
    title: 'Real-world banks mix VMs and containers together on purpose',
    paragraphs: [
      'Big banks do not throw away old rock-solid systems overnight. Their core bank-balance vault stays on traditional Virtual Machines for strict, heavy-duty isolation.',
      'At the exact same time, their newer features — like instant fraud alerts and mobile notifications — run in fast Docker containers so engineers can update them every single day.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A classic bank keeps gold bars inside a thick steel basement vault (VM) while using speedy bike couriers and mobile apps (Containers) to serve customers every second.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Keep stable legacy systems on VMs and run fast-moving microservices in Docker containers.',
  },
  'create-pause-kill': {
    title: 'Every button on the container remote: create, pause, kill & rename',
    paragraphs: [
      '"docker run" is actually two steps glued together: "docker create" builds the room without starting the app, and "docker start" presses play. You can also rename a running container on the fly with "docker rename".',
      'Need a quick maintenance break without losing memory? "docker pause" freezes the app in place until "docker unpause". Need an instant emergency shutoff? "docker kill" pulls the power cord right away (Exit 137) instead of waiting 10 seconds like "docker stop".',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Playing a video game: "pause" freezes the screen right where you are, "stop" saves and quits politely, and "kill" yanks the plug straight out of the wall!',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'create = set up · pause = freeze in RAM · stop = polite exit · kill = instant stop.',
  },
  'cp-diff-filters': {
    title: 'Peek at changed files (diff), copy files in/out (cp), and filter lists',
    paragraphs: [
      'Forgot to attach a folder? "docker cp" lets you copy any file between your laptop and a container — even if the container is already stopped!',
      'Want to see what a container changed while running? "docker diff" lists every Added (A), Changed (C), or Deleted (D) file. And "docker ps -q --filter status=exited" prints just the IDs of stopped containers for quick cleanup.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      '"docker diff" is like "Track Changes" in Google Docs — it instantly highlights every file the container added, edited, or deleted since it started.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use docker cp to move files, docker diff (A/C/D) to audit changes, and ps -q to grab IDs.',
  },
  'docker-alternatives': {
    title: 'Meet Docker’s cousins: Podman, containerd, CRI-O & Kata',
    paragraphs: [
      'Docker invented the modern container workflow, and today other tools use the exact same universal container format (OCI). Podman works almost identically to Docker’s CLI but runs without a root background daemon.',
      'Large Kubernetes clusters usually run super-lean engines like containerd or CRI-O directly, while Kata Containers wraps each container inside a mini VM for extra-tough security.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Think of MP3 music files: whether you play them on Spotify, Apple Music, or VLC (Docker, Podman, containerd), the exact same music file (OCI image) works everywhere.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Learn Docker and the OCI standard once — your images run across Podman, containerd, CRI-O, and Kubernetes.',
  },
  'install-hello-world': {
    title: 'Installing Docker on laptops vs cloud servers — and your first test',
    paragraphs: [
      'On a Mac or Windows laptop, install Docker Desktop (it gives you a nice dashboard plus a hidden Linux helper). On cloud servers (AWS, Azure, Google Cloud), install the lightweight Linux Docker Engine directly.',
      'Right after installing, run "docker run hello-world". If it downloads and prints a welcome message, your entire Docker pipeline works! Stuck on any flag? Type "docker help <command>" anytime.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Running "hello-world" is like plugging in a new printer and printing the 1-page test sheet to prove the ink, paper, and Wi-Fi all work together.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Docker Desktop for laptops, Linux Engine for cloud servers, and hello-world to verify both.',
  },
  'docker-hub-workflow': {
    title: 'How image names work — and how to share your own on Docker Hub',
    paragraphs: [
      'Every image address works like a web link: registry/username/app:version (for example, "myuser/shop-api:1.0"). Official images like "nginx:alpine" have no username prefix and are checked by Docker’s team.',
      'To upload your own app to Docker Hub: label it with "docker tag", sign in with "docker login", upload with "docker push", and delete old unused copies locally with "docker rmi".',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Docker Hub works just like GitHub — except instead of uploading raw source code files, you push ready-to-run packaged apps ("docker push").',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Official images have no username prefix. Publish custom apps with tag -> login -> push.',
  },
  'add-vs-copy-custom-file': {
    title: 'COPY vs ADD, and pointing to a custom Dockerfile with -f',
    paragraphs: [
      'Both COPY and ADD put files into your image, but ADD secretly unzips .tar files automatically and can download web links. Stick with COPY for everyday files so nothing surprising happens!',
      'Have more than one Dockerfile (like Dockerfile.prod)? Pass "-f Dockerfile.prod" during docker build. The dot (.) at the end tells Docker which folder it is allowed to read files from.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'COPY is putting a sealed box neatly onto a shelf; ADD is putting it on the shelf and automatically ripping the tape open if it looks like a zip archive.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Prefer COPY over ADD, and use -f when your Dockerfile has a custom filename or folder.',
  },
  'dangling-images-prune': {
    title: 'Cleaning up leftover "<none>" images with Docker prune',
    paragraphs: [
      'Every time you rebuild "myapp:latest", the old version loses its name tag and turns into a nameless "<none>:<none>" leftover called a Dangling Image. Over weeks, these ghosts eat gigabytes of storage!',
      'Run "docker image prune" to sweep away dangling images, or "docker system prune" to clean stopped containers, unused networks, and dangling layers all at once (your database volumes stay safe unless you add --volumes).',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'When you print a cleaner Version 2 of your science poster and move the name label onto it, Version 1 is still sitting unlabeled on the floor until you recycle it ("prune").',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Check space with "docker system df" and sweep old leftovers safely with "docker system prune".',
  },
  'save-load-images': {
    title: 'Moving Docker images offline with docker save & docker load',
    paragraphs: [
      'What if a secure server has ZERO internet access? Run "docker save -o nginx.tar nginx:alpine" on an online computer to pack the entire Docker Image into one single .tar file.',
      'Walk that file over on a USB drive and run "docker load -i nginx.tar" on the offline server — every layer, tag, and startup instruction comes back 100% intact!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Downloading an entire game installer onto a USB stick at home so you can install it on a cabin computer with no Wi-Fi.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'docker save & load work on IMAGES and preserve all layers, tags, and history.',
  },
  'export-import-containers': {
    title: 'docker export/import (Containers) vs save/load (Images)',
    paragraphs: [
      'While "save" packs an Image, "docker export" snapshots a live Container’s current files — squishing everything down into ONE flat layer.',
      'When you bring it back with "docker import", you get a fresh single-layer image, but all the old layer history and startup settings (CMD/ENV) are gone. Remember this famous rule: Images = save/load; Containers = export/import.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Saving a Photoshop .PSD file keeps every separate layer editable (docker save). Exporting a flat .PNG picture merges everything into one flat image (docker export).',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'save/load = full Image backup with layers. export/import = flat 1-layer Container snapshot.',
  },
  'anonymous-ro-cloud-volumes': {
    title: 'Anonymous volumes, Read-Only locks, and shared Cloud storage (AWS EFS)',
    paragraphs: [
      'If you write "-v /data" without giving it a name, Docker creates an Anonymous Volume with a random gibberish ID — handy for quick scratch folders, but easy to forget on disk.',
      'Add ":ro" to make a volume Read-Only so apps can read files without editing them. And if your app runs across multiple cloud servers at once, connect a shared Cloud Volume like AWS EFS so every server reads the same files.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A Read-Only volume is like a glass-framed museum map everyone can read but nobody can scribble on. AWS EFS is like a shared Google Drive folder every office computer can open at once.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Name your volumes for databases, add :ro for shared static files, and use AWS EFS across multiple cloud servers.',
  },
  'macvlan-vs-ipvlan': {
    title: 'Plugging containers straight into your real office network: macvlan vs ipvlan',
    paragraphs: [
      'Sometimes older company tools want a container to look like a real physical computer sitting directly on the office network (no Docker bridge translation in the middle).',
      'macvlan gives each container its own unique hardware-style MAC address. If your office switch blocks multiple MAC addresses on one cable, use ipvlan instead — it gives containers real network IPs while sharing the host computer’s single MAC address!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'macvlan gives every roommate their own separate mailbox and key on the street. ipvlan puts everyone’s names on one shared mailbox so the postal rules stay happy.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'macvlan = unique MAC per container; ipvlan = shared host MAC (better for strict switches & cloud NICs).',
  },
  'compose-cli-equivalents': {
    title: 'Translating single Docker commands into Compose + a real WordPress stack',
    paragraphs: [
      'Already know basic Docker commands? Compose uses the exact same words for whole multi-container apps: "docker run" becomes "docker compose up -d", "docker ps" becomes "docker compose ps", and "docker rm" becomes "docker compose down".',
      'Look at the WordPress + MySQL example: one short YAML file starts the website, starts the MySQL database, connects them by name, and protects the database in a volume!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Instead of turning on the TV, soundbar, and gaming console with three separate remotes, Docker Compose is one universal remote button that powers all of them on together.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Compose turns long multi-container setups like WordPress + MySQL into one repeatable "compose up -d" command.',
  },
  'hard-vs-soft-limits': {
    title: 'Hard speed limits vs Soft sharing rules — plus fixing memory crashes',
    paragraphs: [
      'Docker gives you two kinds of limits. Hard limits ("--memory=1g" and "--cpus=2") are brick walls an app can NEVER cross (crossing hard RAM triggers an instant OOM Exit 137 stop).',
      'Soft limits ("--memory-reservation=512m" and "--cpu-shares=512") are polite guidelines — an app can borrow extra free RAM or CPU when nobody else needs it, then gives it back when the server gets busy!',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A Hard limit is a 2-slice pizza strict rule no matter what. A Soft limit is "everyone gets at least 2 slices when the party is full, and you can grab extras if slices are left over."',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Hard caps (--memory, --cpus) prevent crashes; Soft caps (--memory-reservation, --cpu-shares) share spare power fairly.',
  },
  'scout-and-trivy-scanning': {
    title: 'Running automatic security X-rays with Docker Scout and Trivy',
    paragraphs: [
      'Before putting an app online, scan it for known bugs! Docker Scout has commands to list bugs ("scout cves"), print every ingredient inside your image ("scout sbom"), compare versions ("scout compare"), and suggest safer base images ("scout recommendations").',
      'Many teams also run Trivy — a super-fast open-source scanner — inside their automated CI checks so any image with HIGH or CRITICAL security holes gets blocked automatically.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Docker Scout and Trivy are like airport luggage X-ray scanners: every bag (image) passes through before boarding the plane (production server).',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Scan every image automatically with Docker Scout or Trivy before pushing to production.',
  },
  'restart-policies-matrix': {
    title: 'Picking the right auto-restart rule when an app crashes',
    paragraphs: [
      'What should Docker do if your app crashes at 3 AM? You pick from 4 simple restart policies: "no" (leave it off), "on-failure:5" (restart only if it crashed with an error, max 5 tries), "always" (always turn it back on), and "unless-stopped" (always turn it back on UNLESS you personally turned it off).',
      'Most teams choose "unless-stopped" for live websites and "on-failure" for short background jobs.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      '"unless-stopped" is like a smart bedroom lamp that turns back on automatically after a power outage — unless you deliberately flipped the switch off before going to sleep.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use --restart=unless-stopped for live services and --restart=on-failure:5 for worker jobs.',
  },
  'cadvisor-and-events': {
    title: 'Watching your containers live with cAdvisor and docker events',
    paragraphs: [
      'On busy servers, you want live graphs instead of typing commands by hand. Google’s free cAdvisor tool watches every container’s CPU, memory, and traffic 24/7 and feeds gorgeous Grafana dashboards via Prometheus.',
      'Need to see what just happened second-by-second? Type "docker events" to watch a live news ticker of every start, crash, OOM kill, and network change inside Docker.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'cAdvisor + Grafana is your car’s dashboard speedometer and temperature gauges; "docker events" is the black-box log recording every warning beep.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Use cAdvisor + Prometheus/Grafana for charts and "docker events" for live incident timelines.',
  },
  'logging-drivers-cloud': {
    title: 'Sending logs safely to the cloud (AWS CloudWatch, ELK, Splunk)',
    paragraphs: [
      'If container logs only sit on one server, deleting the container throws away the clues you need to fix bugs. Docker’s Logging Drivers automatically forward every printed line straight to cloud log services.',
      'With "--log-driver=awslogs", logs fly straight into AWS CloudWatch; teams also use Fluentd, ELK, or Splunk so engineers can search logs from 100 containers in one place.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'Instead of leaving security camera recordings on a fragile memory card inside one camera, you stream them straight to cloud storage so they are never lost.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Print logs to stdout/stderr and let Docker logging drivers ship them to CloudWatch, ELK, or Splunk.',
  },
  'debug-stopped-containers': {
    title: 'Your 6-step rescue checklist when a container quits immediately',
    paragraphs: [
      'Container died right after starting? Don’t panic! Step 1: Run "docker ps -a" to check the Exit Code (1 = app bug, 137 = ran out of RAM). Step 2: Run "docker logs <name>" — logs still work even on stopped containers! Step 3: Run "docker inspect <name>" to check OOMKilled and RestartCount.',
      'Still stuck? Start the image with "--entrypoint sh" so you can step inside interactively, test the command by hand, and verify missing environment variables or folder permissions.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'When a toy robot stops moving, you check the battery light (Exit Code), listen to its error beep (docker logs), and open the battery hatch (--entrypoint sh) to see what came loose.',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'ps -a -> logs (works even when stopped!) -> inspect (OOM & restarts) -> --entrypoint sh.',
  },
  'versioning-promotion-swarm': {
    title: 'Build once, promote safely to production — plus Swarm vs Kubernetes',
    paragraphs: [
      'Never rebuild a brand-new image separately for Testing and Production — tiny package updates could sneak in! Build ONE image tagged with a version number + Git ID (like v1.4.2-a7f9c2) and promote that exact box from Dev -> Staging -> Prod.',
      'When one server is no longer enough, orchestrators manage fleets of servers for you: Docker Swarm is built right into Docker and super simple to start, while Kubernetes is the powerhouse standard for huge companies.',
    ],
    exampleTitle: 'Real-life example',
    exampleBody:
      'A car factory crash-tests the EXACT same car model it sells to customers — it does not build a different car from scratch after passing the test!',
    calloutTitle: 'Simple takeaway',
    calloutBody:
      'Promote the exact same versioned image across environments, and step up to Swarm or Kubernetes for multi-server scale.',
  },
};

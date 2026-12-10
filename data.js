/* ==========================================================================
   Student Skill Exchange Programme — Seeded Peer Resources & Knowledge Base
   ========================================================================== */

window.SKILL_EXCHANGE_DATA = [
  {
    id: "cse205-avl",
    semester: "Sem 3",
    courseCode: "CSE205",
    courseName: "Data Structures & Algorithms",
    unit: "Unit 3",
    topic: "AVL Trees & Rotations Step-by-Step",
    mentor: "Amit Shukla",
    description: "Clear visual walkthrough of LL, RR, LR, and RL balancing rotations with exam examples.",
    rv: 94,
    dp: 91,
    aw: 90,
    upvotes: 48,
    helpful: 64,
    notesFileName: "CSE205_AVL_Rotations_Notes.txt",
    chapters: [
      { title: "Why Balance Factor Matters", time: "00:00", caption: "Balance Factor = Height(Left) - Height(Right) must remain in {-1, 0, +1}." },
      { title: "Single Rotations (LL & RR)", time: "03:45", caption: "Right-rotate fixes LL imbalance; Left-rotate fixes RR imbalance in O(1) pointer swaps." },
      { title: "Double Rotations (LR & RL)", time: "08:20", caption: "LR = Left-rotate child then Right-rotate root. Always trace parent-child-grandchild." },
      { title: "Exam Numerical Walkthrough", time: "12:10", caption: "Inserting [30, 20, 10, 25, 40, 22] step-by-step with height updates." }
    ],
    keyPoints: [
      "Balance Factor (BF) = h(Left) - h(Right); valid AVL nodes always have BF ∈ {-1, 0, +1}.",
      "LL Case → Right Rotation | RR Case → Left Rotation.",
      "LR Case → Left Rotate Left Child, then Right Rotate Unbalanced Node.",
      "Search, Insert, and Delete remain O(log n) worst-case guaranteed."
    ],
    formula: "BF(u) = height(u.left) - height(u.right)  |  Time Complexity: O(log n)",
    aiSummary: "AI Transcript Summary: Start by checking BF bottom-up from the newly inserted node. If |BF| = 2, identify the two steps toward the inserted node (LL, RR, LR, or RL) and apply single or double rotation.",
    waGroupName: "CSE205 Data Structures Doubt Hub",
    seedChat: [
      { sender: "bot", name: "WhatsApp AI Bot", text: "Hi! Ask any CSE205 AVL doubt — I will match the exact video timestamp & notes formula." },
      { sender: "bot", name: "Peer Mentor (Amit)", text: "Tip: For LR rotation, remember 'Left-then-Right' on the lower two nodes first!" }
    ]
  },
  {
    id: "int335-dt",
    semester: "Sem 2",
    courseCode: "INT335",
    courseName: "Design Thinking",
    unit: "Unit 2",
    topic: "Empathy Mapping, POV & How Might We",
    mentor: "Reddipalli Nikhil Eeswar",
    description: "How to convert user interviews into sharp POV statements and actionable HMW design prompts.",
    rv: 90,
    dp: 93,
    aw: 88,
    upvotes: 41,
    helpful: 57,
    notesFileName: "INT335_POV_HMW_Guide.txt",
    chapters: [
      { title: "Empathy vs Assumptions", time: "00:00", caption: "Observe real learner struggles instead of guessing features early." },
      { title: "Crafting a POV Statement", time: "04:15", caption: "User + Need + Surprising Insight = Clear Point of View." },
      { title: "Framing HMW Questions", time: "07:50", caption: "Keep HMW broad enough for ideation, narrow enough to guide prototypes." }
    ],
    keyPoints: [
      "POV Template: [User] needs [Need] because [Insight].",
      "Avoid embedding the final technology inside the problem statement.",
      "Generate 3–5 supporting HMW questions to unlock divergent ideation."
    ],
    formula: "POV = [User] + [Actionable Need] + [Evidence-Backed Insight]",
    aiSummary: "AI Transcript Summary: Good Design Thinking starts by separating observed user pain (fast-paced lectures, fragmented notes) from proposed solutions until the Ideate phase.",
    waGroupName: "INT335 Design Thinking Peer Circle",
    seedChat: [
      { sender: "bot", name: "WhatsApp AI Bot", text: "Need help framing your POV or HMW? Type your project topic and I'll suggest templates." }
    ]
  },
  {
    id: "cse316-os",
    semester: "Sem 4",
    courseCode: "CSE316",
    courseName: "Operating Systems",
    unit: "Unit 3",
    topic: "CPU Scheduling & Banker's Algorithm",
    mentor: "Swapnil Pandey",
    description: "Gantt chart shortcuts for SRTF, Round Robin, and safe-sequence checks in Banker's Algorithm.",
    rv: 89,
    dp: 88,
    aw: 86,
    upvotes: 36,
    helpful: 49,
    notesFileName: "CSE316_Scheduling_Bankers_Notes.txt",
    chapters: [
      { title: "Preemptive vs Non-Preemptive", time: "00:00", caption: "Compare FCFS, SJF, SRTF, and Round Robin turnaround time." },
      { title: "Round Robin Gantt Shortcut", time: "05:10", caption: "Track ready queue order carefully whenever a new process arrives at quantum boundary." },
      { title: "Banker's Safety Matrix", time: "10:05", caption: "Compute Need = Max - Allocation and verify Available >= Need." }
    ],
    keyPoints: [
      "Turnaround Time (TAT) = Completion Time - Arrival Time.",
      "Waiting Time (WT) = Turnaround Time - Burst Time.",
      "Banker's Need Matrix: Need[i][j] = Max[i][j] - Allocation[i][j]."
    ],
    formula: "Need = Max - Allocation  |  TAT = CT - AT  |  WT = TAT - BT",
    aiSummary: "AI Transcript Summary: Always draw the ready queue alongside your Round Robin Gantt chart to prevent tie-breaking mistakes during exams.",
    waGroupName: "CSE316 Operating Systems Doubt Group",
    seedChat: [
      { sender: "bot", name: "WhatsApp AI Bot", text: "Ask about Round Robin tie-breaking or Banker's safety sequence!" }
    ]
  },
  {
    id: "cse306-dbms",
    semester: "Sem 3",
    courseCode: "CSE306",
    courseName: "Database Management Systems",
    unit: "Unit 4",
    topic: "Normalization (1NF to BCNF) Made Simple",
    mentor: "Piyush Kumar",
    description: "Step-by-step functional dependency closure, candidate keys, and lossless decomposition.",
    rv: 92,
    dp: 90,
    aw: 84,
    upvotes: 39,
    helpful: 53,
    notesFileName: "CSE306_Normalization_BCNF.txt",
    chapters: [
      { title: "Finding Candidate Keys", time: "00:00", caption: "Classify attributes into L, R, LR, and Neither to compute X+ closure fast." },
      { title: "2NF & 3NF Rules", time: "04:40", caption: "2NF removes partial dependency; 3NF removes transitive dependency." },
      { title: "BCNF Check", time: "09:15", caption: "Every non-trivial FD X -> Y must have X as a Super Key." }
    ],
    keyPoints: [
      "1NF: Atomic attribute values only (no repeating groups).",
      "2NF: In 1NF + no partial dependency on a proper subset of a candidate key.",
      "3NF: In 2NF + for every X → Y, either X is a super key OR Y is a prime attribute.",
      "BCNF: Every determinant X in X → Y must be a super key."
    ],
    formula: "BCNF: ∀ (X → Y) non-trivial ⇒ X is a Super Key",
    aiSummary: "AI Transcript Summary: Compute attribute closure X+ first. Any attribute never appearing on the RHS of any FD must belong to every candidate key.",
    waGroupName: "CSE306 DBMS Normalization Help",
    seedChat: [
      { sender: "bot", name: "WhatsApp AI Bot", text: "Paste a relation & FDs (e.g., R(A,B,C)) or ask about 3NF vs BCNF!" }
    ]
  },
  {
    id: "mth174-calc",
    semester: "Sem 1",
    courseCode: "MTH174",
    courseName: "Engineering Mathematics",
    unit: "Unit 2",
    topic: "Eigenvalues, Eigenvectors & Cayley-Hamilton",
    mentor: "Prince Ramesh Yadav",
    description: "Quick determinant tricks for 3x3 characteristic equations and finding matrix inverses.",
    rv: 87,
    dp: 89,
    aw: 83,
    upvotes: 31,
    helpful: 44,
    notesFileName: "MTH174_Eigen_Cayley_Sheet.txt",
    chapters: [
      { title: "Characteristic Equation Shortcut", time: "00:00", caption: "Use trace and sum of principal minors for 3x3 matrices." },
      { title: "Finding Eigenvectors", time: "04:55", caption: "Solve (A - λI)X = 0 using row-echelon reduction." },
      { title: "Cayley-Hamilton Inverse", time: "08:40", caption: "Multiply the matrix polynomial by A⁻¹ to compute inverse quickly." }
    ],
    keyPoints: [
      "Sum of eigenvalues = Trace(A); Product of eigenvalues = det(A).",
      "Characteristic equation for 3×3: λ³ - tr(A)λ² + (M₁₁+M₂₂+M₃₃)λ - det(A) = 0.",
      "Every square matrix satisfies its own characteristic equation."
    ],
    formula: "det(A - λI) = 0  |  Σλᵢ = Trace(A)  |  Πλᵢ = det(A)",
    aiSummary: "AI Transcript Summary: Always sanity-check your eigenvalues by confirming their sum equals the diagonal trace of matrix A.",
    waGroupName: "MTH174 Engineering Math Support",
    seedChat: [
      { sender: "bot", name: "WhatsApp AI Bot", text: "Stuck on a 3x3 eigenvalue or Cayley-Hamilton step? Ask right here." }
    ]
  },
  {
    id: "int222-web",
    semester: "Sem 3",
    courseCode: "INT222",
    courseName: "Modern Web & React",
    unit: "Unit 1",
    topic: "React State, Hooks & Firebase Sync",
    mentor: "Pratik Mahapatra",
    description: "Build fast interactive frontends with clean component state, hooks, and cloud API alerts.",
    rv: 91,
    dp: 86,
    aw: 89,
    upvotes: 44,
    helpful: 51,
    notesFileName: "INT222_React_Firebase_Notes.txt",
    chapters: [
      { title: "Component & State Mental Model", time: "00:00", caption: "UI = f(state). Keep state minimal and derive computed views cleanly." },
      { title: "useEffect & API Fetch Patterns", time: "05:00", caption: "Handle loading, error states, and cleanup safely." },
      { title: "Webhook Alerts to WhatsApp", time: "09:30", caption: "Dispatch event notifications from frontend forms to a Node.js webhook." }
    ],
    keyPoints: [
      "Never mutate state directly; pass new objects/arrays to state setters.",
      "Use cleanup functions in useEffect for timers, listeners, and abort controllers.",
      "Keep API secrets in backend environment variables, never in client JS."
    ],
    formula: "UI = f(state)  |  PRS(module) = 0.4Rv + 0.3Dp + 0.3Aw",
    aiSummary: "AI Transcript Summary: Separate presentation components from data/webhook services so your frontend deploys cleanly to GitHub Pages.",
    waGroupName: "INT222 Web & React Builders",
    seedChat: [
      { sender: "bot", name: "WhatsApp AI Bot", text: "Ask about React hooks, GitHub Pages hosting, or webhook alerts!" }
    ]
  }
];

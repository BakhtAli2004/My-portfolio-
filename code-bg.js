/* ============================================================
   CODE RAIN BACKGROUND — code-bg.js
   Draws real code snippets (C++, SQL, HTML, React/JS) slowly
   drifting upward on a canvas behind the star field.
   Theme-aware: bright-on-dark / dim-on-light.
   Performance: pauses when tab hidden, reduced on mobile.
   ============================================================ */
(function () {
    "use strict";

    const canvas = document.getElementById("code-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return; // respect accessibility preference

    const isSmallScreen = () => window.innerWidth < 768;

    /* ----------------------------------------------------------
       CODE SNIPPET POOL
       Real fragments from Bakht's actual skill set.
       Each line is one visual unit that drifts upward.
    ---------------------------------------------------------- */
    const snippets = [
        // C++
        "#include <iostream>",
        "class BankAccount {",
        "  private: double balance;",
        "  public: void deposit(double);",
        "  void withdraw(double amt);",
        "  ~BankAccount() {}",
        "std::vector<Student> records;",
        "for (auto& s : students) {",
        "  cout << s.getName();",
        "fstream file(\"data.txt\");",
        "struct Vehicle { string id; };",
        "int main() { return 0; }",
        "delete[] ptr;",
        "nullptr",
        "push_back(record);",

        // SQL / MySQL
        "SELECT * FROM accounts;",
        "JOIN transactions ON id",
        "WHERE balance > 0",
        "INSERT INTO users VALUES",
        "CREATE TABLE students (",
        "  PRIMARY KEY (id),",
        "ALTER TABLE accounts",
        "UPDATE records SET name=",
        "DELETE FROM temp WHERE",
        "GROUP BY account_type",
        "ORDER BY created_at DESC",
        "INNER JOIN deposits d",
        "HAVING COUNT(*) > 1",
        "INDEX idx_account (id)",

        // Java / Swing
        "public class Login {",
        "  JFrame frame = new",
        "  JButton btn = new JButton",
        "  conn = DriverManager",
        "  stmt.executeQuery(sql);",
        "  ResultSet rs = stmt",
        "  @Override void paint()",
        "  ActionListener al = e ->",
        "  SwingUtilities.invoke",
        "  PreparedStatement ps;",
        "  try { conn.commit(); }",

        // React / JS
        "const [state, setState]",
        "useEffect(() => {", 
        "  return () => cleanup();",
        "}, [dependency]);",
        "useMemo(() => filter(",
        "const App = () => {",
        "  return <Dashboard />;",
        "import { useState }",
        "props.onChange(value);",
        "export default function",
        "async function fetchData()",
        "await res.json();",
        "localStorage.setItem(",
        "document.querySelector(",
        "addEventListener('click'",

        // HTML / CSS
        "<div class=\"container\">",
        "  <section id=\"hero\">",
        "  backdrop-filter: blur",
        "  display: grid;",
        "  grid-template-columns:",
        "  @keyframes fadeIn {",
        "  transform: translateY",
        "  var(--accent-primary)",
        "  border-radius: 10px;",
        "  position: relative;",

        // Assembly flavour
        "MOV AX, 0x1234",
        "INT 21h",
        "PUSH BP",
        "MOV SP, BP",
        "LEA SI, buffer",
        "CMP AX, BX",
        "JNE loop_start",
        "DB 'Hello$'",
    ];

    /* ----------------------------------------------------------
       COLUMN SYSTEM
       Each column has its own snippet, position, speed, opacity.
    ---------------------------------------------------------- */
    let columns = [];
    let width, height, dpr;
    let lastFrame = 0;
    let running = true;

    const FONT_SIZE  = 12;
    const FONT_FACE  = "'JetBrains Mono', 'Courier New', monospace";
    const COL_WIDTH  = 220; // px between columns
    const SPEED_MIN  = 0.18;
    const SPEED_MAX  = 0.55;

    function getTheme() {
        return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    }

    function randomSnippet() {
        return snippets[Math.floor(Math.random() * snippets.length)];
    }

    function randomBetween(a, b) {
        return a + Math.random() * (b - a);
    }

    function buildColumns() {
        columns = [];
        const mobile = isSmallScreen();
        const colW   = mobile ? COL_WIDTH * 1.4 : COL_WIDTH;
        const count  = Math.ceil(width / colW);

        for (let i = 0; i < count; i++) {
            // Stagger starting Y so they don't all appear at once
            columns.push({
                x:       i * colW + randomBetween(0, colW * 0.6),
                y:       randomBetween(-height * 1.2, 0),   // start above or within view
                speed:   randomBetween(SPEED_MIN, SPEED_MAX),
                opacity: randomBetween(0.06, 0.20),
                text:    randomSnippet(),
                fadeIn:  0,  // 0→1 as it enters view
            });
        }
    }

    function resize() {
        dpr    = Math.min(window.devicePixelRatio || 1, 2);
        width  = window.innerWidth;
        height = window.innerHeight;
        canvas.width  = width  * dpr;
        canvas.height = height * dpr;
        canvas.style.width  = width  + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildColumns();
    }

    function draw(timestamp) {
        if (!running) return;
        const dt    = lastFrame ? Math.min(timestamp - lastFrame, 50) : 16;
        lastFrame   = timestamp;
        const theme = getTheme();

        ctx.clearRect(0, 0, width, height);

        ctx.font = `${FONT_SIZE}px ${FONT_FACE}`;

        columns.forEach(col => {
            // Move upward
            col.y -= col.speed * (dt / 16);

            // Fade in gently as it enters the viewport
            if (col.y > -FONT_SIZE) {
                col.fadeIn = Math.min(col.fadeIn + 0.02, 1);
            }

            // Recycle when fully off the top
            if (col.y < -FONT_SIZE * 2) {
                col.y       = height + randomBetween(0, height * 0.5);
                col.text    = randomSnippet();
                col.speed   = randomBetween(SPEED_MIN, SPEED_MAX);
                col.opacity = randomBetween(0.06, 0.20);
                col.fadeIn  = 0;
            }

            const alpha = col.opacity * col.fadeIn;
            if (alpha < 0.005) return; // skip invisible

            if (theme === "dark") {
                // In dark mode: muted green/cyan for code feel
                const r = 120 + Math.floor(col.opacity * 80);
                const g = 200 + Math.floor(col.opacity * 55);
                const b = 160;
                ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
            } else {
                // In light mode: warm ink, barely visible
                ctx.fillStyle = `rgba(60,80,110,${alpha * 0.55})`;
            }

            ctx.fillText(col.text, col.x, col.y);
        });

        requestAnimationFrame(draw);
    }

    /* ----------------------------------------------------------
       LIFECYCLE
    ---------------------------------------------------------- */
    document.addEventListener("visibilitychange", () => {
        running = !document.hidden;
        if (running) {
            lastFrame = 0;
            requestAnimationFrame(draw);
        }
    });

    window.addEventListener("resize", () => {
        resize();
    }, { passive: true });

    resize();
    requestAnimationFrame(draw);
})();
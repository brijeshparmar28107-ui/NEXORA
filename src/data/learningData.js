/* ------------------------------------------------------------------ */
/*  LESSON DATA — real content for HTML, CSS, JavaScript only          */
/*  Courses without entries show "Lesson content coming soon"          */
/* ------------------------------------------------------------------ */

export const lessonData = {
    HTML: {
        "Introduction to HTML": {
            explanation:
                "HTML (HyperText Markup Language) is the standard markup language used to create the structure of web pages. It describes the page using tags, and the browser reads those tags to render content.",
            keyPoints: [
                "HTML stands for HyperText Markup Language.",
                "It is not a programming language — it is a markup language.",
                "Every HTML document starts with <!DOCTYPE html>.",
                "The <html> tag wraps the entire document.",
            ],
            codeExample: `<!DOCTYPE html>
<html>
  <head>
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, NEXORA!</h1>
  </body>
</html>`,
            practice:
                "Create an HTML file with a heading and a paragraph, then open it in your browser.",
            fileName: "index.html",
        },
        "HTML Tags": {
            explanation:
                "HTML tags are the building blocks of a web page. They tell the browser how to display content. Most tags come in pairs: an opening tag and a closing tag.",
            keyPoints: [
                "Tags usually wrap content: <p>Some text</p>.",
                "Some tags are self-closing: <img />, <br />, <hr />.",
                "Tags can have attributes like class, id, src, and href.",
            ],
            codeExample: `<p class="intro">This is a paragraph.</p>
<a href="https://example.com">Click me</a>
<img src="logo.png" alt="Logo" />`,
            practice:
                "Add two different tags to an existing HTML file and describe what each does.",
            fileName: "tags.html",
        },
        "Headings and Paragraphs": {
            explanation:
                "Headings (h1 to h6) organize content by hierarchy. Paragraphs (p) hold blocks of text. Together they give structure and readability to your page.",
            keyPoints: [
                "Use only one <h1> per page — it is the main title.",
                "h2 to h6 are used for subsections.",
                "<p> creates spacing above and below automatically.",
            ],
            codeExample: `<h1>Main Title</h1>
<h2>Section Title</h2>
<p>This is a paragraph of text explaining a concept.</p>`,
            practice:
                "Build a page with an h1, two h2s, and a paragraph under each h2.",
            fileName: "headings.html",
        },
        "Links and Images": {
            explanation:
                "Links use the <a> tag to connect pages. Images use the <img> tag to display graphics. Both rely on attributes to know where to point.",
            keyPoints: [
                '<a href="..."> creates a hyperlink.',
                'target="_blank" opens the link in a new tab.',
                '<img src="..." alt="..." /> requires src and alt.',
            ],
            codeExample: `<a href="https://nexora.app" target="_blank" rel="noopener">
  Visit NEXORA
</a>
<img src="/images/banner.jpg" alt="Banner image" />`,
            practice:
                "Add a link to your favourite website and an image to a small HTML page.",
            fileName: "links.html",
        },
        "Forms and Tables": {
            explanation:
                "Forms collect user input using <input>, <select>, and <textarea>. Tables organize data in rows and columns using <table>, <tr>, <td>, and <th>.",
            keyPoints: [
                "Every form field should have a <label>.",
                "<table> contains <tr> (rows) and <td>/<th> (cells).",
                "Tables are for tabular data — not layout.",
            ],
            codeExample: `<form>
  <label for="email">Email</label>
  <input id="email" type="email" placeholder="you@example.com" />
</form>

<table>
  <tr><th>Name</th><th>Score</th></tr>
  <tr><td>Alice</td><td>92</td></tr>
</table>`,
            practice: "Create a simple login form with email and password fields.",
            fileName: "forms.html",
        },
    },

    CSS: {
        "Introduction to CSS": {
            explanation:
                "CSS (Cascading Style Sheets) controls how HTML looks. It lets you set colors, spacing, fonts, and layout without changing the HTML itself.",
            keyPoints: [
                "CSS can be inline, internal, or external.",
                'External stylesheets are linked with <link rel="stylesheet" href="...">.',
                "Rules follow: selector { property: value; }.",
            ],
            codeExample: `body {
  font-family: system-ui, sans-serif;
  background: #f5f1ff;
  color: #20213a;
}`,
            practice:
                "Create a styles.css file and link it to your HTML document.",
            fileName: "styles.css",
        },
        "Selectors and Properties": {
            explanation:
                "A selector chooses which elements a rule applies to. Properties describe what should change. Class and ID selectors give you finer control.",
            keyPoints: [
                "Tag selector: p { ... }.",
                "Class selector: .intro { ... } — reusable.",
                "ID selector: #main { ... } — unique on the page.",
            ],
            codeExample: `p { color: #20213a; }
.intro { font-weight: 600; }
#hero { padding: 40px; }`,
            practice:
                "Style a heading and a paragraph using class selectors.",
            fileName: "selectors.css",
        },
        "Colors and Fonts": {
            explanation:
                "Colors can be set in hex, rgb(), or named form. Font families control typography — always end with a fallback like sans-serif.",
            keyPoints: [
                "Use hex (#7C3AED) or rgb(124, 58, 237).",
                "font-size, font-weight, and line-height control text appearance.",
                "Use web-safe fallbacks: system-ui, sans-serif.",
            ],
            codeExample: `h1 {
  color: #7c3aed;
  font-family: system-ui, sans-serif;
  font-size: 2.5rem;
  font-weight: 700;
}`,
            practice:
                "Change the color and font-size of all headings in your page.",
            fileName: "typography.css",
        },
        "Flexbox and Grid": {
            explanation:
                "Flexbox and Grid are modern layout systems. Flexbox is best for one-dimensional layouts (rows OR columns). Grid is best for two-dimensional layouts (rows AND columns).",
            keyPoints: [
                "display: flex; with justify-content and align-items centers content.",
                "display: grid; with grid-template-columns creates column layouts.",
                "gap adds spacing between children.",
            ],
            codeExample: `.row {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}`,
            practice:
                "Lay out three cards in a row using Flexbox, then the same using Grid.",
            fileName: "layout.css",
        },
        "Responsive Design": {
            explanation:
                "Responsive design uses media queries to apply different CSS at different screen sizes, usually mobile-first.",
            keyPoints: [
                "@media (min-width: 768px) { ... } applies styles from 768px up.",
                "Use relative units (rem, %) instead of fixed pixels.",
                "Flexible grids + media queries = responsive layouts.",
            ],
            codeExample: `.grid { grid-template-columns: 1fr; }

@media (min-width: 768px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}`,
            practice:
                "Write a media query that turns a single-column layout into three columns on tablets.",
            fileName: "responsive.css",
        },
    },

    JavaScript: {
        "Variables and Data Types": {
            explanation:
                "JavaScript uses let and const to declare variables. Data types include strings, numbers, booleans, objects, arrays, null, and undefined.",
            keyPoints: [
                "const — cannot be reassigned.",
                "let — can be reassigned.",
                "Avoid var in modern code.",
            ],
            codeExample: `const name = "Alice";      // string
let age = 25;              // number
const isStudent = true;    // boolean
const scores = [90, 85, 92]; // array
const user = { name: "Alice", age: 25 }; // object`,
            practice:
                "Declare three variables using const and one using let.",
            fileName: "variables.js",
        },
        Operators: {
            explanation:
                "JavaScript has arithmetic, comparison, logical, and assignment operators. Use === for equality — not ==.",
            keyPoints: [
                "=== compares value and type (preferred).",
                "&& (and), || (or), ! (not) combine conditions.",
                "?? provides a default when the left side is null/undefined.",
            ],
            codeExample: `const total = 10 + 5;           // 15
const isAdult = age >= 18;     // true/false
const isReady = isAdult && !isStudent;`,
            practice:
                "Use === to compare two values and log the result to the console.",
            fileName: "operators.js",
        },
        "Conditions and Loops": {
            explanation:
                "Conditions branch code with if/else and switch. Loops repeat code with for and while.",
            keyPoints: [
                "if (condition) { ... } else { ... }.",
                "for (let i = 0; i < 5; i++) iterates a fixed number of times.",
                "for...of iterates over array values directly.",
            ],
            codeExample: `if (age >= 18) {
  console.log("Adult");
} else {
  console.log("Minor");
}

const scores = [90, 85, 92];
for (const score of scores) {
  console.log(score);
}`,
            practice: "Write a loop that prints the numbers 1 through 10.",
            fileName: "loops.js",
        },
        Functions: {
            explanation:
                "Functions are reusable blocks of code. You can declare them with function or as arrow functions.",
            keyPoints: [
                "Functions take parameters and return a value.",
                "Arrow functions: (a, b) => a + b.",
                'Default parameters: function greet(name = "Guest") { ... }.',
            ],
            codeExample: `function add(a, b) {
  return a + b;
}

const multiply = (a, b) => a * b;

console.log(add(2, 3));      // 5
console.log(multiply(4, 5)); // 20`,
            practice:
                "Write a function that takes a name and returns a greeting string.",
            fileName: "functions.js",
        },
        "DOM Manipulation": {
            explanation:
                "The DOM (Document Object Model) is the browser's representation of HTML. JavaScript can read and change it to make pages interactive.",
            keyPoints: [
                'document.getElementById("id") finds an element.',
                'element.textContent = "..." changes its text.',
                'element.addEventListener("click", fn) handles interactions.',
            ],
            codeExample: `const button = document.getElementById("btn");
const heading = document.getElementById("title");

button.addEventListener("click", () => {
  heading.textContent = "You clicked!";
});`,
            practice:
                "Add a button that changes the text of a heading when clicked.",
            fileName: "dom.js",
        },
    },
};

export default lessonData;
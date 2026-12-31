/* ------------------------------------------------------------------ */
/*  NEXORA LEARNING SYSTEM — LESSON DATA                               */
/*  Complete educational curricula for NEXORA courses                  */
/*  Structure: lessonData[courseSlug].chapters[].lessons[]             */
/*  Data only — no React components                                    */
/* ------------------------------------------------------------------ */

export const lessonData = {

    /* ================================================================== */
    /*  HTML — full curriculum (5 chapters, 15 lessons)                    */
    /* ================================================================== */
    html: {
        courseSlug: "html",
        courseTitle: "HTML",
        description:
            "Learn how to structure web pages using HTML5. From basic tags to semantic markup, forms, and accessibility.",
        chapters: [
            {
                id: "html-ch-1",
                title: "Getting Started with HTML",
                description: "Understand what HTML is and write your first web page.",
                lessons: [
                    {
                        id: "html-l-1",
                        title: "What is HTML?",
                        duration: "10 min",
                        content:
                            "HTML stands for HyperText Markup Language. It is the standard markup language used to create the structure of every web page. HTML uses tags to tell the browser how to display content. When a browser loads an HTML file, it reads the tags from top to bottom and builds the page. HTML is not a programming language — it is a markup language. It cannot make decisions or perform calculations, but it provides the structure that CSS and JavaScript build upon.",
                        keyPoints: [
                            "HTML stands for HyperText Markup Language",
                            "HTML provides the structure of a web page",
                            "HTML is a markup language, not a programming language",
                            "Browsers read HTML top to bottom",
                        ],
                        example:
                            "<!DOCTYPE html>\n<html>\n  <head>\n    <title>My First Page</title>\n  </head>\n  <body>\n    <h1>Hello, World!</h1>\n  </body>\n</html>",
                        expectedOutput:
                            "A browser tab titled 'My First Page' displaying a large heading 'Hello, World!'",
                        practiceTask:
                            "Create an HTML file called index.html with a heading that says your name, and open it in your browser.",
                    },
                    {
                        id: "html-l-2",
                        title: "HTML Document Structure",
                        duration: "12 min",
                        content:
                            "Every HTML document follows the same basic structure. The <!DOCTYPE html> declaration tells the browser this is an HTML5 document. The <html> element wraps the entire page. Inside it, the <head> contains metadata like the page title, character encoding, and links to stylesheets — none of this is visible in the page itself. The <body> contains everything the user sees: headings, paragraphs, images, links, and more.",
                        keyPoints: [
                            "Start every page with <!DOCTYPE html>",
                            "<html> wraps the whole document",
                            "<head> contains metadata, not visible content",
                            "<body> contains visible content",
                        ],
                        example:
                            "<!DOCTYPE html>\n<html>\n  <head>\n    <meta charset='UTF-8'>\n    <title>My Website</title>\n  </head>\n  <body>\n    <h1>Welcome</h1>\n    <p>This is my page.</p>\n  </body>\n</html>",
                        expectedOutput:
                            "A page with a heading 'Welcome' and a paragraph 'This is my page.'",
                        practiceTask:
                            "Add a meta description tag inside the <head> with a short description of your page.",
                    },
                    {
                        id: "html-l-3",
                        title: "Comments and Whitespace",
                        duration: "8 min",
                        content:
                            "HTML comments let you leave notes in your code that browsers ignore. They start with <!-- and end with -->. Comments are useful for explaining sections of code or temporarily disabling markup. HTML also collapses multiple spaces and line breaks into a single space when rendered. If you want to preserve whitespace, use the <pre> tag or CSS.",
                        keyPoints: [
                            "Comments start with <!-- and end with -->",
                            "Browsers do not render HTML comments",
                            "Multiple spaces collapse into one by default",
                            "<pre> preserves whitespace and line breaks",
                        ],
                        example:
                            "<!-- This is a comment -->\n<p>Hello     World</p>\n<pre>Hello     World</pre>",
                        expectedOutput:
                            "The first paragraph shows 'Hello World' (collapsed spaces). The <pre> block keeps all the spaces.",
                        practiceTask:
                            "Add a comment above each major section of your HTML page explaining what it does.",
                    },
                ],
            },
            {
                id: "html-ch-2",
                title: "Text and Headings",
                description: "Learn to structure text content with headings, paragraphs, and emphasis.",
                lessons: [
                    {
                        id: "html-l-4",
                        title: "Headings (h1 to h6)",
                        duration: "10 min",
                        content:
                            "HTML has six heading levels: h1 through h6. Use only one h1 per page — it is the main title. h2 is used for major sections, h3 for subsections, and so on. Headings create a clear hierarchy that helps both users and search engines understand your page. Screen readers also use headings to help users navigate.",
                        keyPoints: [
                            "h1 is the largest heading, h6 is the smallest",
                            "Use only one h1 per page for SEO and accessibility",
                            "Headings create a document outline",
                            "Heading levels should not be skipped",
                        ],
                        example:
                            "<h1>Main Title</h1>\n<h2>Section One</h2>\n<h3>Subsection</h3>\n<h2>Section Two</h2>",
                        expectedOutput:
                            "A large 'Main Title', then 'Section One' with a subsection, then 'Section Two'.",
                        practiceTask:
                            "Write an article outline with an h1, two h2 headings, and one h3 under each h2.",
                    },
                    {
                        id: "html-l-5",
                        title: "Paragraphs and Line Breaks",
                        duration: "8 min",
                        content:
                            "The <p> tag creates a paragraph of text. Browsers automatically add space above and below paragraphs. If you need a single line break inside a paragraph without starting a new one, use <br>. However, avoid using <br> just to create spacing — use CSS for that. Each paragraph should contain a single idea.",
                        keyPoints: [
                            "<p> creates a paragraph with automatic spacing",
                            "<br> inserts a single line break",
                            "Do not use <br> for spacing — use CSS",
                            "Each paragraph should express one idea",
                        ],
                        example:
                            "<p>This is the first paragraph. It has multiple sentences.</p>\n<p>This is the second paragraph.<br>And this is on the same paragraph but a new line.</p>",
                        expectedOutput:
                            "Two paragraphs with spacing between them, the second one with a line break inside.",
                        practiceTask:
                            "Write three short paragraphs about a hobby you enjoy, with a <br> in the second one.",
                    },
                    {
                        id: "html-l-6",
                        title: "Bold, Italic, and Semantic Emphasis",
                        duration: "10 min",
                        content:
                            "HTML offers several ways to emphasize text. <strong> makes text important — browsers render it bold. <em> emphasizes text — browsers render it italic. There are also <b> (visually bold) and <i> (visually italic), but <strong> and <em> carry meaning for screen readers. Use <strong> and <em> by default. Additional tags include <mark> (highlighted), <small> (smaller text), and <del> / <ins> (deleted / inserted).",
                        keyPoints: [
                            "<strong> — important text (rendered bold)",
                            "<em> — emphasized text (rendered italic)",
                            "<b> and <i> are purely visual",
                            "Prefer semantic tags for accessibility",
                        ],
                        example:
                            "<p>This is <strong>important</strong> and this is <em>emphasized</em>.</p>\n<p>The price is <del>$50</del> <ins>$30</ins>.</p>",
                        expectedOutput:
                            "The word 'important' appears bold, 'emphasized' appears italic, $50 is crossed out, $30 is underlined.",
                        practiceTask:
                            "Write a paragraph where one word is bold, another italic, and one sentence is marked as deleted.",
                    },
                ],
            },
            {
                id: "html-ch-3",
                title: "Lists and Links",
                description: "Organize content with lists and connect pages with links.",
                lessons: [
                    {
                        id: "html-l-7",
                        title: "Ordered and Unordered Lists",
                        duration: "10 min",
                        content:
                            "Lists are used to group related items. <ul> creates an unordered list with bullet points. <ol> creates an ordered list with numbers. Each item inside is wrapped in <li>. Lists can be nested — put a new <ul> or <ol> inside an <li> to create sublists.",
                        keyPoints: [
                            "<ul> = unordered (bulleted) list",
                            "<ol> = ordered (numbered) list",
                            "<li> = list item (only valid inside ul or ol)",
                            "Nested lists go inside an li",
                        ],
                        example:
                            "<h2>Fruits</h2>\n<ul>\n  <li>Apple</li>\n  <li>Banana</li>\n  <li>Mango</li>\n</ul>\n\n<ol>\n  <li>First step</li>\n  <li>Second step</li>\n</ol>",
                        expectedOutput:
                            "A bulleted list of fruits and a numbered list of steps.",
                        practiceTask:
                            "Create an ordered list of your favorite foods, with an unordered sublist under the first item.",
                    },
                    {
                        id: "html-l-8",
                        title: "Links with <a>",
                        duration: "12 min",
                        content:
                            "The <a> tag creates a hyperlink. The href attribute tells the browser where to go. Links can point to other web pages (external), other pages on your site (internal), email addresses (mailto:), phone numbers (tel:), or anchor positions on the same page (#section-id). Use target='_blank' to open in a new tab, and always pair it with rel='noopener noreferrer' for security.",
                        keyPoints: [
                            "href is the destination URL",
                            "External: href='https://example.com'",
                            "Internal: href='/about'",
                            "New tab: target='_blank' rel='noopener noreferrer'",
                        ],
                        example:
                            "<a href='https://example.com'>Visit Example</a>\n<a href='https://example.com' target='_blank' rel='noopener noreferrer'>Open in new tab</a>\n<a href='mailto:hello@example.com'>Email me</a>\n<a href='#section-2'>Jump to section 2</a>",
                        expectedOutput:
                            "Four clickable links — one opens Example in the same tab, one in a new tab, one opens an email composer, one scrolls to #section-2.",
                        practiceTask:
                            "Create a navigation section with links to three different websites, one opening in a new tab.",
                    },
                    {
                        id: "html-l-9",
                        title: "Images with <img>",
                        duration: "10 min",
                        content:
                            "The <img> tag embeds an image. It is a self-closing tag — no closing tag needed. The src attribute holds the image URL. The alt attribute provides text for screen readers and shows when the image fails to load. You should also set width and height to prevent layout shifts. Common formats: JPG, PNG, WebP, SVG, GIF.",
                        keyPoints: [
                            "<img> is self-closing",
                            "src is required (image URL)",
                            "alt is required for accessibility",
                            "width and height prevent layout shift",
                        ],
                        example:
                            "<img src='/images/logo.png' alt='NEXORA logo' width='120' height='40'>\n<img src='https://example.com/photo.jpg' alt='Mountain landscape'>",
                        expectedOutput:
                            "Two images displayed — a logo and a landscape photo, with alt text visible if the images fail.",
                        practiceTask:
                            "Add three images to a page: one local, one from a URL, one with an alt describing it in detail.",
                    },
                ],
            },
            {
                id: "html-ch-4",
                title: "Tables and Forms",
                description: "Display tabular data and collect user input.",
                lessons: [
                    {
                        id: "html-l-10",
                        title: "HTML Tables",
                        duration: "12 min",
                        content:
                            "Tables display data in rows and columns. Use <table> as the wrapper. Inside it, <tr> creates a row. Each row contains <td> (data cell) or <th> (header cell). You can also use <thead>, <tbody>, and <tfoot> to group sections. Tables should only be used for tabular data — never for page layout.",
                        keyPoints: [
                            "<table> wraps the whole table",
                            "<tr> = one row",
                            "<th> = header cell, <td> = data cell",
                            "Use <thead>, <tbody>, <tfoot> for structure",
                        ],
                        example:
                            "<table>\n  <thead>\n    <tr><th>Name</th><th>Score</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Alice</td><td>92</td></tr>\n    <tr><td>Bob</td><td>85</td></tr>\n  </tbody>\n</table>",
                        expectedOutput:
                            "A table with two columns (Name, Score) and two data rows.",
                        practiceTask:
                            "Create a 3-column table showing 5 products with their name, price, and quantity.",
                    },
                    {
                        id: "html-l-11",
                        title: "Forms and Inputs",
                        duration: "14 min",
                        content:
                            "Forms collect user input. Wrap them in <form>. Inputs are created with <input>, <textarea>, <select>, and <button>. Every input should have an associated <label> via for='id' for accessibility. Common input types: text, email, password, number, checkbox, radio, file, date. Use <button type='submit'> to submit the form.",
                        keyPoints: [
                            "<form> wraps all form controls",
                            "Use <label for='id'> for accessibility",
                            "Input types: text, email, password, number, date",
                            "Submit button: <button type='submit'>",
                        ],
                        example:
                            "<form>\n  <label for='email'>Email</label>\n  <input id='email' type='email' placeholder='you@example.com'>\n  <label for='pwd'>Password</label>\n  <input id='pwd' type='password'>\n  <button type='submit'>Sign In</button>\n</form>",
                        expectedOutput:
                            "A form with email and password inputs and a 'Sign In' button.",
                        practiceTask:
                            "Create a registration form with name, email, password, a checkbox for terms, and a submit button.",
                    },
                    {
                        id: "html-l-12",
                        title: "Select, Textarea, and Validation",
                        duration: "10 min",
                        content:
                            "<select> creates a dropdown menu with <option> children. <textarea> creates a multi-line text input. HTML5 adds built-in validation: required prevents empty submission, pattern validates with a regex, minlength/maxlength restrict length, min/max limit numbers. This reduces the need for JavaScript validation.",
                        keyPoints: [
                            "<select> + <option> creates a dropdown",
                            "<textarea> creates multi-line text",
                            "required, pattern, minlength validate input",
                            "type='email' and 'number' auto-validate",
                        ],
                        example:
                            "<select id='country'>\n  <option>India</option>\n  <option>USA</option>\n</select>\n\n<textarea id='msg' required minlength='10'></textarea>\n<input type='email' required pattern='.*@.*\\..*'>",
                        expectedOutput:
                            "A dropdown, a textarea that requires at least 10 chars, and an email input.",
                        practiceTask:
                            "Build a contact form with a country dropdown, a message textarea, and validation attributes.",
                    },
                ],
            },
            {
                id: "html-ch-5",
                title: "Semantic HTML and Accessibility",
                description: "Write meaningful, accessible HTML using modern semantic tags.",
                lessons: [
                    {
                        id: "html-l-13",
                        title: "Semantic Tags",
                        duration: "12 min",
                        content:
                            "Semantic HTML uses tags that describe their content. <header> is the top section. <nav> contains navigation. <main> wraps the main content. <article> is a self-contained piece of content. <section> groups related content. <aside> is tangential content. <footer> is the bottom section. Semantic HTML improves SEO, accessibility, and code readability.",
                        keyPoints: [
                            "<header>, <nav>, <main>, <section>, <article>, <aside>, <footer>",
                            "Semantic tags describe purpose, not appearance",
                            "Improves SEO and screen reader navigation",
                            "Do not use <div> when a semantic tag fits",
                        ],
                        example:
                            "<header>\n  <h1>My Blog</h1>\n  <nav><a href='/'>Home</a></nav>\n</header>\n<main>\n  <article>\n    <h2>Post Title</h2>\n    <p>Content...</p>\n  </article>\n</main>\n<footer>&copy; 2026</footer>",
                        expectedOutput:
                            "A page with proper header, navigation, main content, and footer.",
                        practiceTask:
                            "Convert a div-heavy layout into one using semantic HTML5 tags.",
                    },
                    {
                        id: "html-l-14",
                        title: "Accessibility Basics",
                        duration: "10 min",
                        content:
                            "Accessibility means making your site usable by people with disabilities. Use alt text on images, labels on inputs, enough color contrast, keyboard navigation, and ARIA roles where needed. Screen readers use your HTML structure to understand the page. Heading hierarchy matters. Semantic HTML is the foundation of accessibility.",
                        keyPoints: [
                            "Always use alt on images",
                            "Always use label on inputs",
                            "Heading levels should not skip",
                            "Add aria-label for icon-only buttons",
                        ],
                        example:
                            "<button aria-label='Close dialog'>X</button>\n<img src='photo.jpg' alt='Sunset over mountains'>\n<label for='name'>Full name</label><input id='name'>",
                        expectedOutput:
                            "A button with a screen reader label, an image with alt, and a labeled input.",
                        practiceTask:
                            "Add accessibility improvements to a page you wrote earlier: alt, labels, and aria-labels.",
                    },
                    {
                        id: "html-l-15",
                        title: "HTML Best Practices",
                        duration: "10 min",
                        content:
                            "Good HTML is clean, indented, and semantic. Indent nested elements by 2 spaces. Use lowercase tag names and attribute names. Quote all attribute values. Close all tags. Use meaningful class and id names. Separate structure (HTML) from styling (CSS) and behavior (JS). Validate your HTML with the W3C validator.",
                        keyPoints: [
                            "Indent nested elements",
                            "Use lowercase tags and attributes",
                            "Quote attribute values",
                            "Validate HTML with W3C validator",
                        ],
                        example:
                            "<!-- Good -->\n<div class='card'>\n  <h2 class='card-title'>Title</h2>\n  <p class='card-text'>Description</p>\n</div>\n\n<!-- Bad -->\n<DIV CLASS=card><H2>Title</H2><P>Description</DIV>",
                        expectedOutput:
                            "Clean, indented HTML that is easy to read and validate.",
                        practiceTask:
                            "Validate your index.html with validator.w3.org and fix any warnings.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  CSS — full curriculum (5 chapters, 15 lessons)                     */
    /* ================================================================== */
    css: {
        courseSlug: "css",
        courseTitle: "CSS",
        description:
            "Master CSS to style beautiful, responsive websites. From selectors to Flexbox, Grid, animations, and responsive design.",
        chapters: [
            {
                id: "css-ch-1",
                title: "CSS Fundamentals",
                description: "Understand what CSS is and how to apply it to HTML.",
                lessons: [
                    {
                        id: "css-l-1",
                        title: "What is CSS?",
                        duration: "10 min",
                        content:
                            "CSS (Cascading Style Sheets) controls the appearance of HTML. It defines colors, fonts, spacing, layout, and visual effects. CSS can be applied in three ways: inline (style attribute on a tag), internal (<style> tag in the head), or external (a separate .css file linked via <link>). External CSS is the preferred method because it separates style from structure and is cached by browsers.",
                        keyPoints: [
                            "CSS controls the appearance of HTML",
                            "Three ways to apply CSS: inline, internal, external",
                            "Prefer external stylesheets",
                            "CSS rules: selector { property: value; }",
                        ],
                        example:
                            "<link rel='stylesheet' href='styles.css'>\n\n/* styles.css */\nbody {\n  font-family: Arial, sans-serif;\n  background: #f5f1ff;\n}",
                        expectedOutput:
                            "The whole page uses the Arial font and has a soft lavender background.",
                        practiceTask:
                            "Create an external styles.css file and link it to an HTML page.",
                    },
                    {
                        id: "css-l-2",
                        title: "Selectors",
                        duration: "12 min",
                        content:
                            "Selectors choose which elements a CSS rule applies to. The universal selector (*) matches everything. Tag selectors (p) match by element. Class selectors (.intro) match elements with class='intro'. ID selectors (#main) match the element with id='main'. Combined selectors (div.card) match elements that are both. Multiple selectors (h1, h2) apply to all listed.",
                        keyPoints: [
                            "* matches all elements",
                            "Tag, class (.name), and ID (#name) selectors",
                            "Use classes for reusable styles",
                            "Combine selectors: div.card, nav a",
                        ],
                        example:
                            "p { color: navy; }\n.intro { font-weight: bold; }\n#hero { padding: 40px; }\n.nav a { text-decoration: none; }",
                        expectedOutput:
                            "All paragraphs are navy, elements with class 'intro' are bold, the #hero element has extra padding, and links inside .nav have no underline.",
                        practiceTask:
                            "Style a page with three different selector types: tag, class, and ID.",
                    },
                    {
                        id: "css-l-3",
                        title: "Specificity and Cascade",
                        duration: "10 min",
                        content:
                            "When multiple CSS rules target the same element, specificity determines which wins. Specificity is calculated as: inline style > ID > class > tag. If specificity is equal, the rule that appears last in the stylesheet wins. The !important declaration overrides everything but should be avoided. Understanding the cascade prevents frustrating styling bugs.",
                        keyPoints: [
                            "Inline > ID > class > tag",
                            "Higher specificity wins",
                            "Later rules override earlier if specificity is equal",
                            "Avoid !important unless truly necessary",
                        ],
                        example:
                            "p { color: black; }\n.intro { color: blue; }\n#main p { color: green; }\n\n<!-- #main p wins if the p is inside #main.intro -->",
                        expectedOutput:
                            "The paragraph inside #main is green — the ID selector has the highest specificity.",
                        practiceTask:
                            "Create three rules targeting the same element with different specificity and predict which wins.",
                    },
                ],
            },
            {
                id: "css-ch-2",
                title: "Colors, Fonts, and Box Model",
                description: "Style text, backgrounds, and element spacing.",
                lessons: [
                    {
                        id: "css-l-4",
                        title: "Colors in CSS",
                        duration: "10 min",
                        content:
                            "CSS supports several color formats: named colors (red, blue), hex (#7C3AED), rgb(124, 58, 237), rgba with opacity, and hsl. Use color for text and background-color for backgrounds. Modern CSS also supports gradients via linear-gradient() and radial-gradient(). Choose colors with good contrast for accessibility.",
                        keyPoints: [
                            "Hex: #RRGGBB",
                            "rgb() and rgba() for transparency",
                            "background-color vs background",
                            "Use gradients for visual interest",
                        ],
                        example:
                            "body {\n  background: #F3EEFF;\n  color: #20213A;\n}\n.button {\n  background: linear-gradient(135deg, #7C3AED, #A78BFA);\n  color: white;\n}",
                        expectedOutput:
                            "The page has a lavender background, dark text, and buttons with a purple gradient.",
                        practiceTask:
                            "Style a page with a pastel background, dark text, and two different color buttons.",
                    },
                    {
                        id: "css-l-5",
                        title: "Typography",
                        duration: "12 min",
                        content:
                            "Typography controls how text looks. Key properties: font-family (font stack), font-size (use rem), font-weight (100-900), line-height (1.5 for readability), letter-spacing, and text-transform. Always end font-family with a fallback like sans-serif. Use relative units (rem) instead of pixels so text scales with browser settings.",
                        keyPoints: [
                            "font-family ends with fallback: Arial, sans-serif",
                            "font-size uses rem units for accessibility",
                            "line-height 1.5 is comfortable to read",
                            "text-align: left, center, right, justify",
                        ],
                        example:
                            "body {\n  font-family: system-ui, -apple-system, sans-serif;\n  font-size: 1rem;\n  line-height: 1.6;\n  color: #20213A;\n}\nh1 {\n  font-size: 2.5rem;\n  font-weight: 700;\n  letter-spacing: -0.02em;\n}",
                        expectedOutput:
                            "Readable body text with a bold, large heading.",
                        practiceTask:
                            "Style all headings and paragraphs on a page with appropriate font sizes and line-height.",
                    },
                    {
                        id: "css-l-6",
                        title: "The Box Model",
                        duration: "14 min",
                        content:
                            "Every HTML element is a rectangular box. The box model has four parts: content (the actual text or image), padding (space inside the border), border (the edge), and margin (space outside the border). By default, width and height apply to the content box only. Setting box-sizing: border-box makes width include padding and border — much easier to work with. Apply this globally.",
                        keyPoints: [
                            "Content → padding → border → margin",
                            "box-sizing: border-box is essential",
                            "margin: 0 auto centers a block element",
                            "padding vs margin: padding is inside, margin is outside",
                        ],
                        example:
                            "* {\n  box-sizing: border-box;\n}\n.card {\n  padding: 20px;\n  border: 1px solid #ddd;\n  margin: 16px 0;\n  width: 300px;\n}",
                        expectedOutput:
                            "A white card with padding inside, a thin border, and space around it.",
                        practiceTask:
                            "Create a box with padding, border, and margin — measure each part using browser DevTools.",
                    },
                ],
            },
            {
                id: "css-ch-3",
                title: "Layout with Flexbox",
                description: "Master the modern one-dimensional layout system.",
                lessons: [
                    {
                        id: "css-l-7",
                        title: "Flexbox Basics",
                        duration: "12 min",
                        content:
                            "Flexbox is a one-dimensional layout system for arranging items in a row or column. Set display: flex on a container. Its direct children become flex items. Use justify-content to align along the main axis and align-items for the cross axis. Flexbox solves many layout problems that used to require floats or position hacks.",
                        keyPoints: [
                            "display: flex turns a container into a flex container",
                            "justify-content: horizontal alignment",
                            "align-items: vertical alignment",
                            "gap adds spacing between items",
                        ],
                        example:
                            ".nav {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 16px;\n}",
                        expectedOutput:
                            "Navigation items are spaced evenly across the row and vertically centered.",
                        practiceTask:
                            "Create a navigation bar with logo on the left and links on the right using Flexbox.",
                    },
                    {
                        id: "css-l-8",
                        title: "Flex Direction and Wrapping",
                        duration: "10 min",
                        content:
                            "flex-direction controls the main axis. row (default) places items horizontally. column places them vertically. row-reverse and column-reverse flip the order. By default flex items try to fit on one line. flex-wrap: wrap allows them to wrap to the next line when there is not enough space — useful for responsive layouts.",
                        keyPoints: [
                            "flex-direction: row | column | row-reverse | column-reverse",
                            "flex-wrap: wrap allows multi-line flex",
                            "flex: 1 makes items share space equally",
                            "flex-basis sets initial size before growing",
                        ],
                        example:
                            ".card-grid {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 16px;\n}\n.card {\n  flex: 1 1 240px;\n}",
                        expectedOutput:
                            "Cards wrap to new rows and each takes at least 240px, growing to fill available space.",
                        practiceTask:
                            "Build a flex grid that shows 3 cards per row on desktop and 1 on mobile using wrap.",
                    },
                    {
                        id: "css-l-9",
                        title: "Centering with Flexbox",
                        duration: "8 min",
                        content:
                            "Centering content is one of the most common CSS tasks. With Flexbox it becomes trivial: set display: flex on the parent, then justify-content: center and align-items: center. This centers both horizontally and vertically. For centering a single block, margin: auto inside a flex container works too.",
                        keyPoints: [
                            "display: flex + justify-content: center + align-items: center",
                            "Centers both horizontal and vertical",
                            "flex: 1 makes a child fill available space",
                            "margin: auto centers within flex items",
                        ],
                        example:
                            ".hero {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 100vh;\n}",
                        expectedOutput:
                            "A full-height section with content perfectly centered both ways.",
                        practiceTask:
                            "Create a full-screen landing section with a title and button centered using Flexbox.",
                    },
                ],
            },
            {
                id: "css-ch-4",
                title: "CSS Grid",
                description: "Master the two-dimensional layout system for complex designs.",
                lessons: [
                    {
                        id: "css-l-10",
                        title: "Grid Basics",
                        duration: "12 min",
                        content:
                            "CSS Grid is a two-dimensional layout system — it handles rows and columns simultaneously. Set display: grid on the container. Use grid-template-columns and grid-template-rows to define tracks. Use gap to space cells. Grid is perfect for page layouts, card grids, and any design with structured columns and rows.",
                        keyPoints: [
                            "display: grid creates a grid container",
                            "grid-template-columns defines column tracks",
                            "grid-template-rows defines row tracks",
                            "gap adds spacing between grid cells",
                        ],
                        example:
                            ".grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 24px;\n}",
                        expectedOutput:
                            "A three-column grid with equal-width columns and 24px spacing between items.",
                        practiceTask:
                            "Create a 3-column grid of product cards with 20px gaps.",
                    },
                    {
                        id: "css-l-11",
                        title: "Grid Lines and Areas",
                        duration: "14 min",
                        content:
                            "Grid cells are addressed by line numbers starting at 1. Use grid-column and grid-row to place an item across multiple tracks: grid-column: 1 / 3 spans from line 1 to line 3 (2 columns). Grid-template-areas lets you name regions and lay out a page like a map. This is powerful for complex layouts like headers, sidebars, and footers.",
                        keyPoints: [
                            "grid-column: start / end places an item across columns",
                            "grid-template-areas names layout regions",
                            "Use '.' for empty cells",
                            "Grid areas create readable layouts",
                        ],
                        example:
                            ".layout {\n  display: grid;\n  grid-template-columns: 200px 1fr;\n  grid-template-rows: auto 1fr auto;\n  grid-template-areas:\n    'header header'\n    'sidebar main'\n    'footer footer';\n}\nheader { grid-area: header; }\naside { grid-area: sidebar; }\nmain { grid-area: main; }\nfooter { grid-area: footer; }",
                        expectedOutput:
                            "A page layout with header spanning full width, sidebar on left, main content on right, and footer at bottom.",
                        practiceTask:
                            "Create a page layout with header, sidebar, main, and footer using grid-template-areas.",
                    },
                    {
                        id: "css-l-12",
                        title: "Responsive Grids",
                        duration: "10 min",
                        content:
                            "Responsive grids adapt to screen size. Use grid-template-columns with auto-fit and minmax() to create columns that automatically wrap: repeat(auto-fit, minmax(250px, 1fr)). This creates as many columns as fit in the available width, each at least 250px. Combined with media queries for finer control, this gives beautifully responsive layouts.",
                        keyPoints: [
                            "repeat(auto-fit, minmax(250px, 1fr)) creates responsive columns",
                            "auto-fit drops empty tracks",
                            "auto-fill keeps empty tracks",
                            "Media queries refine breakpoints",
                        ],
                        example:
                            ".grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));\n  gap: 20px;\n}",
                        expectedOutput:
                            "As many 250px+ columns as fit — 1 on mobile, 2-3 on tablet, 3-4 on desktop.",
                        practiceTask:
                            "Build a fully responsive card grid using auto-fit and minmax.",
                    },
                ],
            },
            {
                id: "css-ch-5",
                title: "Responsive Design and Animations",
                description: "Create adaptive layouts and delightful interactions.",
                lessons: [
                    {
                        id: "css-l-13",
                        title: "Media Queries",
                        duration: "12 min",
                        content:
                            "Media queries apply CSS rules only when certain conditions are met — typically viewport width. The syntax is @media (min-width: 768px) { ... }. Use mobile-first design: write base styles for mobile, then add media queries for larger screens. Common breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl). Combine multiple conditions with and.",
                        keyPoints: [
                            "Mobile-first: base styles first, then min-width queries",
                            "Common breakpoints: 640, 768, 1024, 1280px",
                            "Combine conditions with and",
                            "Test on real devices",
                        ],
                        example:
                            ".grid { grid-template-columns: 1fr; }\n@media (min-width: 768px) {\n  .grid { grid-template-columns: repeat(2, 1fr); }\n}\n@media (min-width: 1024px) {\n  .grid { grid-template-columns: repeat(3, 1fr); }\n}",
                        expectedOutput:
                            "The grid is one column on mobile, two on tablet, three on desktop.",
                        practiceTask:
                            "Add media queries so a layout stacks on mobile and becomes two columns on tablet.",
                    },
                    {
                        id: "css-l-14",
                        title: "Transitions and Transforms",
                        duration: "10 min",
                        content:
                            "Transitions smoothly animate changes between two states. Define transition: property duration easing. Transforms move, scale, rotate, and skew elements without affecting layout. Common transforms: translate(), scale(), rotate(). Combine them with transitions for hover effects, button presses, and micro-interactions.",
                        keyPoints: [
                            "transition: property duration ease",
                            "transform: translate, scale, rotate",
                            "Use will-change sparingly",
                            "Prefer transforms over animating layout properties",
                        ],
                        example:
                            ".button {\n  background: #7C3AED;\n  transition: all 0.2s ease;\n}\n.button:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 8px 20px rgba(124,58,237,0.3);\n}",
                        expectedOutput:
                            "Hovering over the button lifts it slightly and adds a shadow.",
                        practiceTask:
                            "Add hover effects to three buttons using transforms and transitions.",
                    },
                    {
                        id: "css-l-15",
                        title: "CSS Animations",
                        duration: "12 min",
                        content:
                            "CSS animations use @keyframes to define states over time and animation to apply them. Define a keyframe: @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }. Then apply: animation: pulse 2s infinite. Animations are more powerful than transitions because they can loop and use multiple stages.",
                        keyPoints: [
                            "@keyframes defines the animation sequence",
                            "animation applies it to an element",
                            "animation-iteration-count: infinite loops",
                            "Respect prefers-reduced-motion",
                        ],
                        example:
                            "@keyframes pulse {\n  0%, 100% { transform: scale(1); }\n  50% { transform: scale(1.05); }\n}\n.badge {\n  animation: pulse 2s ease-in-out infinite;\n}\n@media (prefers-reduced-motion: reduce) {\n  .badge { animation: none; }\n}",
                        expectedOutput:
                            "A badge that pulses gently. Users who prefer reduced motion see it static.",
                        practiceTask:
                            "Create a loading spinner using @keyframes with rotating transform.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  JAVASCRIPT — full curriculum (5 chapters, 15 lessons)              */
    /* ================================================================== */
    javascript: {
        courseSlug: "javascript",
        courseTitle: "JavaScript",
        description:
            "Learn JavaScript from fundamentals to advanced concepts. Variables, functions, DOM, async programming, and modern ES6+ features.",
        chapters: [
            {
                id: "js-ch-1",
                title: "JavaScript Fundamentals",
                description: "Write your first JavaScript and understand how it runs in the browser.",
                lessons: [
                    {
                        id: "js-l-1",
                        title: "What is JavaScript?",
                        duration: "10 min",
                        content:
                            "JavaScript is the programming language of the web. It runs in the browser and makes web pages interactive — responding to clicks, validating forms, and fetching data. JavaScript can be added directly in an HTML file with <script> tags or in a separate .js file. In Node.js, JavaScript runs on the server too. Every modern web app uses JavaScript.",
                        keyPoints: [
                            "JavaScript makes web pages interactive",
                            "Runs in the browser and on servers (Node.js)",
                            "Add via <script> tag or external .js file",
                            "Interpreted language — no compilation needed",
                        ],
                        example:
                            "<script>\n  console.log('Hello, NEXORA!');\n  alert('Welcome!');\n</script>",
                        expectedOutput:
                            "An alert box shows 'Welcome!' and 'Hello, NEXORA!' appears in the console.",
                        practiceTask:
                            "Create an HTML file with a <script> tag that logs your name to the console.",
                    },
                    {
                        id: "js-l-2",
                        title: "Variables: let, const, and var",
                        duration: "12 min",
                        content:
                            "Variables store data. Use const for values that never change, let for values that may be reassigned, and avoid var in modern code — var has function scope while const and let have block scope. Always declare variables before using them. Variable names should be descriptive and camelCase: firstName, totalPrice.",
                        keyPoints: [
                            "const — cannot be reassigned",
                            "let — can be reassigned",
                            "Avoid var in modern JavaScript",
                            "Names should be camelCase and descriptive",
                        ],
                        example:
                            "const name = 'Alice';\nlet age = 25;\nage = 26; // OK\n// name = 'Bob'; // Error — const cannot be reassigned",
                        expectedOutput:
                            "age becomes 26. Attempting to reassign name throws an error.",
                        practiceTask:
                            "Declare three const variables and two let variables. Try reassigning a const to see the error.",
                    },
                    {
                        id: "js-l-3",
                        title: "Data Types",
                        duration: "12 min",
                        content:
                            "JavaScript has primitive types: string (text), number (integers and decimals), boolean (true/false), null, undefined, symbol, and bigint. It also has object types: arrays, functions, and objects. Use typeof to check a value's type. JavaScript is dynamically typed — variables can hold any type.",
                        keyPoints: [
                            "Primitives: string, number, boolean, null, undefined",
                            "Objects: arrays, functions, objects",
                            "typeof returns the type",
                            "JavaScript is dynamically typed",
                        ],
                        example:
                            "const text = 'Hello';      // string\nconst count = 42;          // number\nconst isReady = true;      // boolean\nconst list = [1, 2, 3];    // array (object)\nconst user = { name: 'A' }; // object\nconsole.log(typeof text);   // 'string'",
                        expectedOutput:
                            "Logs 'string' to the console.",
                        practiceTask:
                            "Declare one variable of each primitive type and log each typeof result.",
                    },
                ],
            },
            {
                id: "js-ch-2",
                title: "Operators and Control Flow",
                description: "Compare values, make decisions, and repeat code with loops.",
                lessons: [
                    {
                        id: "js-l-4",
                        title: "Operators",
                        duration: "12 min",
                        content:
                            "JavaScript has arithmetic operators (+, -, *, /, %, **), comparison operators (==, ===, !=, !==, <, >, <=, >=), logical operators (&&, ||, !, ??), and assignment operators (=, +=, -=). Always use === (strict equality) instead of == to avoid type coercion surprises. The ?? operator returns the right side if the left is null or undefined.",
                        keyPoints: [
                            "Use === and !== for strict comparison",
                            "&&, ||, ! combine boolean logic",
                            "?? handles null/undefined defaults",
                            "+=, -=, *=, /= are compound assignments",
                        ],
                        example:
                            "console.log(5 === 5);        // true\nconsole.log(5 === '5');      // false (different types)\nconsole.log(5 == '5');       // true (type coercion)\nconst x = null ?? 'default';  // 'default'",
                        expectedOutput:
                            "Logs true, false, true, and 'default'.",
                        practiceTask:
                            "Use === to compare three pairs of values and predict the result before running.",
                    },
                    {
                        id: "js-l-5",
                        title: "Conditions: if, else, switch",
                        duration: "10 min",
                        content:
                            "Use if to run code only when a condition is true. Add else if for more branches, and else for the fallback. Use switch for multiple exact comparisons — it is clearer than a long if-else chain when checking one value against many cases.",
                        keyPoints: [
                            "if (cond) { ... } else { ... }",
                            "else if adds more branches",
                            "switch works for exact-value checks",
                            "Ternary: cond ? a : b",
                        ],
                        example:
                            "if (age >= 18) {\n  console.log('Adult');\n} else if (age >= 13) {\n  console.log('Teen');\n} else {\n  console.log('Child');\n}\n\nconst label = age >= 18 ? 'Adult' : 'Minor';",
                        expectedOutput:
                            "Logs the appropriate age category and sets label based on the condition.",
                        practiceTask:
                            "Write an if/else chain that assigns a grade (A–F) based on a numeric score.",
                    },
                    {
                        id: "js-l-6",
                        title: "Loops: for, while, and for...of",
                        duration: "12 min",
                        content:
                            "Loops repeat code. Use for when you know the number of iterations: for (let i = 0; i < 5; i++). Use while when the condition is dynamic. Use for...of to iterate over array values directly. Use for...in for object keys (but be careful — it also walks the prototype chain). Prefer array methods like map, filter, and forEach when possible.",
                        keyPoints: [
                            "for (init; condition; increment) — classic loop",
                            "while (condition) — runs while true",
                            "for...of — iterate arrays and iterables",
                            "for...in — iterate object keys (use cautiously)",
                        ],
                        example:
                            "for (let i = 0; i < 3; i++) {\n  console.log(i); // 0, 1, 2\n}\n\nconst fruits = ['apple', 'banana'];\nfor (const fruit of fruits) {\n  console.log(fruit);\n}",
                        expectedOutput:
                            "Logs 0, 1, 2, then 'apple' and 'banana'.",
                        practiceTask:
                            "Write a loop that prints the numbers 1 to 10, but only the even ones.",
                    },
                ],
            },
            {
                id: "js-ch-3",
                title: "Functions and Arrays",
                description: "Organize code with functions and manipulate arrays.",
                lessons: [
                    {
                        id: "js-l-7",
                        title: "Functions",
                        duration: "12 min",
                        content:
                            "Functions are reusable blocks of code. Declare with function name(params) { ... } or as arrow functions: const name = (params) => { ... }. Functions can take default parameters, return values, and accept any number of arguments. Arrow functions have a shorter syntax and inherit this from the surrounding scope.",
                        keyPoints: [
                            "function name() {} — function declaration",
                            "const fn = () => {} — arrow function",
                            "return sends a value back",
                            "Default params: function greet(name = 'Guest')",
                        ],
                        example:
                            "function add(a, b) {\n  return a + b;\n}\nconst multiply = (a, b) => a * b;\nconsole.log(add(2, 3));     // 5\nconsole.log(multiply(4, 5)); // 20",
                        expectedOutput:
                            "Logs 5 and 20 to the console.",
                        practiceTask:
                            "Write a function that takes a name and returns 'Hello, NAME!'.",
                    },
                    {
                        id: "js-l-8",
                        title: "Arrays and Array Methods",
                        duration: "14 min",
                        content:
                            "Arrays store ordered lists. Access with index: arr[0]. Common methods: push (add to end), pop (remove from end), shift (remove from start), unshift (add to start), slice (copy part), splice (change in place), map (transform), filter (keep matching), reduce (aggregate), find (first match), includes (check membership). Mastering these makes your code concise and expressive.",
                        keyPoints: [
                            "push, pop, shift, unshift modify arrays",
                            "map, filter, reduce are functional methods",
                            "find returns the first match",
                            "Use spread [...arr] to copy",
                        ],
                        example:
                            "const nums = [1, 2, 3, 4];\nconst doubled = nums.map(n => n * 2);     // [2, 4, 6, 8]\nconst evens = nums.filter(n => n % 2 === 0); // [2, 4]\nconst sum = nums.reduce((a, n) => a + n, 0); // 10\nconsole.log(doubled, evens, sum);",
                        expectedOutput:
                            "Logs [2, 4, 6, 8], [2, 4], and 10.",
                        practiceTask:
                            "Given an array of numbers, use map, filter, and reduce to get the sum of squares of even numbers.",
                    },
                    {
                        id: "js-l-9",
                        title: "Objects",
                        duration: "12 min",
                        content:
                            "Objects store key-value pairs. Create with { key: value }. Access properties with dot notation (obj.key) or bracket notation (obj['key']). Add or update properties directly. Use destructuring to extract values: const { name, age } = user. Object methods include Object.keys, Object.values, Object.entries, and spread (...obj) for shallow copies.",
                        keyPoints: [
                            "obj.key or obj['key'] to access",
                            "const { name } = obj — destructuring",
                            "Spread {...obj} makes a shallow copy",
                            "Object.keys/values/entries iterate",
                        ],
                        example:
                            "const user = { name: 'Alice', age: 25, city: 'Mumbai' };\nconsole.log(user.name);    // Alice\nconst { age } = user;\nconsole.log(age);          // 25\nconst copy = { ...user, age: 26 };\nconsole.log(copy.age);     // 26",
                        expectedOutput:
                            "Logs 'Alice', 25, and 26.",
                        practiceTask:
                            "Create an object representing a book (title, author, year) and print each property.",
                    },
                ],
            },
            {
                id: "js-ch-4",
                title: "DOM Manipulation and Events",
                description: "Make your pages interactive by changing HTML and handling user input.",
                lessons: [
                    {
                        id: "js-l-10",
                        title: "Selecting Elements",
                        duration: "10 min",
                        content:
                            "The DOM (Document Object Model) represents the page as objects you can manipulate. Select elements with document.getElementById, document.querySelector, and document.querySelectorAll. querySelector accepts any CSS selector, making it very flexible. Once selected, you can read or change properties like textContent, innerHTML, style, and classList.",
                        keyPoints: [
                            "document.getElementById('id')",
                            "document.querySelector('.class')",
                            "document.querySelectorAll('div') returns a NodeList",
                            "textContent vs innerHTML",
                        ],
                        example:
                            "const title = document.getElementById('title');\ntitle.textContent = 'Updated!';\n\nconst buttons = document.querySelectorAll('.btn');\nbuttons.forEach(b => b.classList.add('active'));",
                        expectedOutput:
                            "The element with id 'title' shows 'Updated!' and all .btn elements get the 'active' class.",
                        practiceTask:
                            "Select an element by ID and change its text when the page loads.",
                    },
                    {
                        id: "js-l-11",
                        title: "Events",
                        duration: "12 min",
                        content:
                            "Events let your code respond to user actions. attach with addEventListener('click', handler). Common events: click, input, change, submit, keydown, mouseover. The event object passed to the handler contains details like event.target (which element fired). Use event.preventDefault() to stop default behavior (e.g., form submission).",
                        keyPoints: [
                            "addEventListener('event', handler)",
                            "event.target is the element that fired",
                            "event.preventDefault() stops default action",
                            "Remove listeners with removeEventListener",
                        ],
                        example:
                            "const btn = document.querySelector('#save');\nbtn.addEventListener('click', (e) => {\n  e.preventDefault();\n  console.log('Clicked!');\n});",
                        expectedOutput:
                            "Clicking the button logs 'Clicked!' and prevents any default action.",
                        practiceTask:
                            "Add a click handler to a button that increments a counter displayed on the page.",
                    },
                    {
                        id: "js-l-12",
                        title: "Creating and Modifying Elements",
                        duration: "12 min",
                        content:
                            "You can create new elements with document.createElement('tag'), set their properties, and append them to the DOM with appendChild or append. Remove them with element.remove(). Modify classes with classList.add, remove, toggle. Set attributes with setAttribute. These skills let you build dynamic UIs from scratch.",
                        keyPoints: [
                            "document.createElement('div') creates an element",
                            "parent.appendChild(child) adds it",
                            "element.remove() removes it",
                            "classList.add/remove/toggle",
                        ],
                        example:
                            "const list = document.getElementById('list');\nconst item = document.createElement('li');\nitem.textContent = 'New item';\nlist.appendChild(item);",
                        expectedOutput:
                            "A new <li> with text 'New item' is added to the list on the page.",
                        practiceTask:
                            "Build a 'Add Task' form that creates a new list item for each submission.",
                    },
                ],
            },
            {
                id: "js-ch-5",
                title: "Async JavaScript and Modern Features",
                description: "Fetch data, handle promises, and use modern JavaScript syntax.",
                lessons: [
                    {
                        id: "js-l-13",
                        title: "Promises",
                        duration: "14 min",
                        content:
                            "A Promise represents a value that will be available later. It has three states: pending, fulfilled, rejected. Chain .then() for success and .catch() for errors. Promises let you handle async operations without deeply nested callbacks. Every fetch call returns a Promise.",
                        keyPoints: [
                            "Promise states: pending, fulfilled, rejected",
                            "promise.then(onSuccess).catch(onError)",
                            "Promise.all runs multiple promises in parallel",
                            "Use finally for cleanup",
                        ],
                        example:
                            "fetch('https://api.example.com/data')\n  .then(res => res.json())\n  .then(data => console.log(data))\n  .catch(err => console.error(err));",
                        expectedOutput:
                            "Fetches data from the URL and logs it, or logs an error if the request fails.",
                        practiceTask:
                            "Fetch data from a public API and display a list of items on the page.",
                    },
                    {
                        id: "js-l-14",
                        title: "Async/Await",
                        duration: "12 min",
                        content:
                            "async/await is syntactic sugar over Promises that makes async code look synchronous. Mark a function with async, then use await inside it to pause until a Promise resolves. Wrap in try/catch for error handling. This is the modern standard for async JavaScript.",
                        keyPoints: [
                            "async functions return a Promise",
                            "await pauses until the Promise resolves",
                            "Use try/catch for error handling",
                            "Avoid await inside loops (use Promise.all)",
                        ],
                        example:
                            "async function loadUsers() {\n  try {\n    const res = await fetch('https://api.example.com/users');\n    const users = await res.json();\n    console.log(users);\n  } catch (err) {\n    console.error('Failed:', err);\n  }\n}",
                        expectedOutput:
                            "Fetches users and logs them, or logs an error if the fetch fails.",
                        practiceTask:
                            "Rewrite a Promise chain using async/await with try/catch.",
                    },
                    {
                        id: "js-l-15",
                        title: "Modern ES6+ Features",
                        duration: "12 min",
                        content:
                            "ES6 and beyond added many useful features: template literals (`Hello ${name}`), destructuring, spread (...), arrow functions, default parameters, modules (import/export), optional chaining (?.), nullish coalescing (??), and Object/Array methods. Using modern syntax makes code shorter, clearer, and more expressive.",
                        keyPoints: [
                            "Template literals with backticks",
                            "Destructuring and spread operators",
                            "Optional chaining: obj?.a?.b",
                            "Modules: import / export",
                        ],
                        example:
                            "const name = 'Alice';\nconsole.log(`Hello, ${name}!`);\n\nconst user = { info: { age: 25 } };\nconsole.log(user?.info?.age);    // 25\nconsole.log(user?.profile?.age); // undefined",
                        expectedOutput:
                            "Logs 'Hello, Alice!', 25, and undefined (no error).",
                        practiceTask:
                            "Refactor an old ES5 function to use template literals, destructuring, and arrow syntax.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  TYPESCRIPT — 3 chapters, 9 lessons                                 */
    /* ================================================================== */
    typescript: {
        courseSlug: "typescript",
        courseTitle: "TypeScript",
        description:
            "Add static typing to JavaScript. Learn types, interfaces, generics, and how to use TypeScript with React and Node.",
        chapters: [
            {
                id: "ts-ch-1",
                title: "Getting Started",
                description: "Understand what TypeScript is and set up your first project.",
                lessons: [
                    {
                        id: "ts-l-1",
                        title: "What is TypeScript?",
                        duration: "10 min",
                        content:
                            "TypeScript is a superset of JavaScript that adds static types. It compiles to plain JavaScript that runs anywhere. Types catch errors at compile time — before code reaches users. TypeScript is developed by Microsoft and used by many large teams.",
                        keyPoints: [
                            "TypeScript = JavaScript + static types",
                            "Compiles to plain JavaScript",
                            "Catches errors before runtime",
                            "Works with React, Vue, Angular, Node",
                        ],
                        example:
                            "// TypeScript\nfunction greet(name: string): string {\n  return `Hello, ${name}!`;\n}\nconsole.log(greet('Alice'));",
                        expectedOutput:
                            "Compiles to JavaScript and logs 'Hello, Alice!'.",
                        practiceTask:
                            "Install TypeScript and write a simple typed function that adds two numbers.",
                    },
                    {
                        id: "ts-l-2",
                        title: "Basic Types",
                        duration: "12 min",
                        content:
                            "TypeScript's basic types: string, number, boolean, null, undefined, void, any, unknown. Use type annotations on variables, function parameters, and return values. any disables type checking (avoid it). unknown is safer — you must narrow the type before using it.",
                        keyPoints: [
                            "Primitives: string, number, boolean",
                            "void — function returns nothing",
                            "Avoid any — use unknown instead",
                            "Type annotations: const name: string = 'A'",
                        ],
                        example:
                            "const name: string = 'Alice';\nconst age: number = 25;\nconst isReady: boolean = true;\nfunction log(msg: string): void {\n  console.log(msg);\n}",
                        expectedOutput:
                            "Compiles cleanly. Trying to assign 42 to name would error.",
                        practiceTask:
                            "Write three typed variables and a function with typed parameters and return type.",
                    },
                    {
                        id: "ts-l-3",
                        title: "Type Inference",
                        duration: "10 min",
                        content:
                            "TypeScript often infers types automatically. const name = 'Alice' has type string without annotation. Use explicit annotations where inference is unclear. Inference keeps code concise while still providing safety.",
                        keyPoints: [
                            "TS infers types from assigned values",
                            "Annotations are optional when inference is obvious",
                            "Annotate function params and complex variables",
                            "let x = 5 infers number",
                        ],
                        example:
                            "const name = 'Alice';        // inferred string\nlet count = 0;               // inferred number\nconst names = ['A', 'B'];    // inferred string[]",
                        expectedOutput:
                            "No errors. TypeScript knows the types automatically.",
                        practiceTask:
                            "Declare five variables without annotations and hover over them to see inferred types.",
                    },
                ],
            },
            {
                id: "ts-ch-2",
                title: "Interfaces and Type Aliases",
                description: "Describe the shape of objects and unions of types.",
                lessons: [
                    {
                        id: "ts-l-4",
                        title: "Interfaces",
                        duration: "12 min",
                        content:
                            "An interface describes the shape of an object. Define properties and their types. Functions can accept interfaces as parameter types. Optional properties use ?. Readonly properties use readonly. Interfaces are extendable.",
                        keyPoints: [
                            "interface User { name: string; age: number; }",
                            "Optional properties: age?: number",
                            "Extend interfaces: interface Admin extends User {}",
                            "Use interfaces for object shapes",
                        ],
                        example:
                            "interface User {\n  id: number;\n  name: string;\n  email?: string;\n}\nfunction greet(user: User) {\n  console.log(user.name);\n}\ngreet({ id: 1, name: 'Alice' });",
                        expectedOutput:
                            "Logs 'Alice'. Omitting name or passing wrong types would error.",
                        practiceTask:
                            "Create a Product interface with name, price, and optional discount fields.",
                    },
                    {
                        id: "ts-l-5",
                        title: "Type Aliases and Unions",
                        duration: "10 min",
                        content:
                            "Type aliases name any type: type ID = string | number. Union types allow multiple types: type Status = 'pending' | 'success' | 'error'. Literal types are exact values. Intersection types combine with &: type Admin = User & { role: 'admin' }.",
                        keyPoints: [
                            "type ID = string | number",
                            "Union: value can be one of several types",
                            "Literal: 'pending' | 'success'",
                            "Intersection: A & B combines",
                        ],
                        example:
                            "type Status = 'pending' | 'success' | 'error';\nfunction log(s: Status) { console.log(s); }\nlog('success'); // OK\n// log('unknown'); // Error",
                        expectedOutput:
                            "Compiles. Passing an invalid status string would error.",
                        practiceTask:
                            "Create a union type for weekday names and a function that accepts it.",
                    },
                    {
                        id: "ts-l-6",
                        title: "Enums",
                        duration: "10 min",
                        content:
                            "Enums define a set of named constants. Numeric enums auto-number from 0. String enums assign explicit string values. Enums are useful for status codes, roles, and other fixed sets of values. Prefer string enums for readability.",
                        keyPoints: [
                            "enum Direction { Up, Down, Left, Right }",
                            "Numeric enums auto-increment",
                            "String enums: 'UP' = 'UP'",
                            "Prefer union types for simple sets",
                        ],
                        example:
                            "enum Role {\n  Admin = 'ADMIN',\n  User = 'USER',\n  Guest = 'GUEST',\n}\nfunction check(role: Role) {\n  if (role === Role.Admin) console.log('Admin');\n}\ncheck(Role.Admin);",
                        expectedOutput:
                            "Logs 'Admin'.",
                        practiceTask:
                            "Create a string enum for order statuses (pending, shipped, delivered, cancelled).",
                    },
                ],
            },
            {
                id: "ts-ch-3",
                title: "Generics and Advanced Types",
                description: "Write flexible, reusable typed code.",
                lessons: [
                    {
                        id: "ts-l-7",
                        title: "Generics",
                        duration: "14 min",
                        content:
                            "Generics let you write code that works with any type while preserving type safety. A generic function takes a type parameter: function identity<T>(arg: T): T { return arg; }. TypeScript infers T from usage. Use generics for functions, classes, and interfaces that work across many types.",
                        keyPoints: [
                            "function identity<T>(arg: T): T",
                            "T is inferred when calling",
                            "Constrained generics: <T extends string>",
                            "Generics avoid using any",
                        ],
                        example:
                            "function first<T>(arr: T[]): T | undefined {\n  return arr[0];\n}\nconst n = first([1, 2, 3]);       // number\nconst s = first(['a', 'b']);      // string",
                        expectedOutput:
                            "n is typed number, s is typed string.",
                        practiceTask:
                            "Write a generic function that takes an array and returns its last item.",
                    },
                    {
                        id: "ts-l-8",
                        title: "Utility Types",
                        duration: "12 min",
                        content:
                            "TypeScript provides built-in utility types: Partial<T> makes all properties optional, Required<T> makes them required, Readonly<T> makes them readonly, Pick<T, K> selects properties, Omit<T, K> removes properties. These save you from writing repetitive type definitions.",
                        keyPoints: [
                            "Partial<T> — all optional",
                            "Required<T> — all required",
                            "Pick/Omit — select or remove properties",
                            "Readonly<T> — prevents modification",
                        ],
                        example:
                            "interface User { id: number; name: string; email: string; }\ntype UserUpdate = Partial<User>;\ntype UserPreview = Pick<User, 'id' | 'name'>;\nconst update: UserUpdate = { name: 'Bob' };",
                        expectedOutput:
                            "update is valid — only name provided. UserPreview has just id and name.",
                        practiceTask:
                            "Use Partial and Pick to create update and preview types for a Product interface.",
                    },
                    {
                        id: "ts-l-9",
                        title: "TypeScript with React",
                        duration: "14 min",
                        content:
                            "TypeScript integrates well with React. Type props with interfaces: interface Props { title: string; }. Type useState: const [count, setCount] = useState<number>(0). Type event handlers: (e: React.ChangeEvent<HTMLInputElement>) => void. Type refs: useRef<HTMLDivElement>(null). These annotations catch most bugs before they reach the user.",
                        keyPoints: [
                            "interface Props { title: string }",
                            "useState<number>(0) for typed state",
                            "Type event handlers explicitly",
                            "useRef<HTMLDivElement>(null) for refs",
                        ],
                        example:
                            "interface ButtonProps {\n  label: string;\n  onClick: () => void;\n}\n\nfunction Button({ label, onClick }: ButtonProps) {\n  return <button onClick={onClick}>{label}</button>;\n}",
                        expectedOutput:
                            "A typed Button component that requires label and onClick.",
                        practiceTask:
                            "Convert a plain JS React component to use TypeScript props interfaces.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  REACT — 3 chapters, 9 lessons                                      */
    /* ================================================================== */
    react: {
        courseSlug: "react",
        courseTitle: "React.js",
        description:
            "Build modern user interfaces with React — components, hooks, routing, and real projects.",
        chapters: [
            {
                id: "react-ch-1",
                title: "React Fundamentals",
                description: "Understand components, JSX, and props.",
                lessons: [
                    {
                        id: "react-l-1",
                        title: "What is React?",
                        duration: "10 min",
                        content:
                            "React is a JavaScript library for building user interfaces. It was created by Facebook and is now the most popular UI library. React uses a component-based architecture — you build UIs by composing small, reusable components. React updates the DOM efficiently using a virtual DOM.",
                        keyPoints: [
                            "React is a library for building UIs",
                            "Component-based architecture",
                            "Virtual DOM for efficient updates",
                            "Declarative rendering",
                        ],
                        example:
                            "function App() {\n  return <h1>Hello, React!</h1>;\n}\nexport default App;",
                        expectedOutput:
                            "A page displaying 'Hello, React!'",
                        practiceTask:
                            "Create a React app with Vite and display your name in an h1.",
                    },
                    {
                        id: "react-l-2",
                        title: "JSX and Components",
                        duration: "12 min",
                        content:
                            "JSX lets you write HTML-like syntax in JavaScript. A component is a function that returns JSX. Components must start with a capital letter. Return a single root element (or a fragment <>...</>). Use {} to embed JavaScript expressions inside JSX.",
                        keyPoints: [
                            "JSX looks like HTML inside JS",
                            "Component names start with capital letter",
                            "Return single root element or fragment",
                            "{expression} embeds JS in JSX",
                        ],
                        example:
                            "function Greeting() {\n  const name = 'Alice';\n  return (\n    <>\n      <h1>Hello!</h1>\n      <p>Welcome, {name}.</p>\n    </>\n  );\n}",
                        expectedOutput:
                            "A page showing an h1 'Hello!' and a paragraph 'Welcome, Alice.'",
                        practiceTask:
                            "Create a Profile component that renders a name and email from variables.",
                    },
                    {
                        id: "react-l-3",
                        title: "Props",
                        duration: "12 min",
                        content:
                            "Props pass data from parent to child components. Define props by destructuring the function parameter: function Card({ title }) { ... }. Props are read-only — a child cannot modify them. Use PropTypes or TypeScript to document props for safety.",
                        keyPoints: [
                            "Props flow from parent to child",
                            "Destructure props in function signature",
                            "Props are read-only",
                            "Document props with PropTypes or TS",
                        ],
                        example:
                            "function Card({ title, children }) {\n  return (\n    <div className='card'>\n      <h2>{title}</h2>\n      {children}\n    </div>\n  );\n}\n\n<Card title='Hello'>Content</Card>",
                        expectedOutput:
                            "A card with the title 'Hello' and the word 'Content' inside.",
                        practiceTask:
                            "Create a Card component that accepts title and children, and use it three times.",
                    },
                ],
            },
            {
                id: "react-ch-2",
                title: "State and Events",
                description: "Make components interactive with state and event handlers.",
                lessons: [
                    {
                        id: "react-l-4",
                        title: "useState Hook",
                        duration: "14 min",
                        content:
                            "The useState hook gives functional components local state. Call it at the top of the component: const [count, setCount] = useState(0). The array destructures into current value and setter. Calling setCount triggers a re-render with the new value. Never mutate state directly — always use the setter.",
                        keyPoints: [
                            "const [state, setState] = useState(initialValue)",
                            "Calling setter re-renders the component",
                            "Never mutate state directly",
                            "Multiple useState calls are fine",
                        ],
                        example:
                            "function Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <div>\n      <p>Count: {count}</p>\n      <button onClick={() => setCount(count + 1)}>+1</button>\n    </div>\n  );\n}",
                        expectedOutput:
                            "A counter that increments each time you click +1.",
                        practiceTask:
                            "Create a toggle button that switches a boolean state between true and false.",
                    },
                    {
                        id: "react-l-5",
                        title: "Event Handling",
                        duration: "10 min",
                        content:
                            "React events are similar to DOM events but use camelCase (onClick, onChange, onSubmit). Pass a function reference — not a call — to the event handler. Use e.preventDefault() to stop default actions. Function handlers receive the SyntheticEvent object.",
                        keyPoints: [
                            "onClick, onChange, onSubmit — camelCase",
                            "Pass a function: onClick={handleClick}",
                            "Do not call inline: onClick={handleClick()}",
                            "e.preventDefault() stops defaults",
                        ],
                        example:
                            "function Form() {\n  const [name, setName] = useState('');\n  return (\n    <form onSubmit={(e) => { e.preventDefault(); alert(name); }}>\n      <input value={name} onChange={(e) => setName(e.target.value)} />\n      <button type='submit'>Submit</button>\n    </form>\n  );\n}",
                        expectedOutput:
                            "An input whose value is tracked in state. Submit shows the name.",
                        practiceTask:
                            "Create a form that tracks two inputs (name and email) in state and logs them on submit.",
                    },
                    {
                        id: "react-l-6",
                        title: "useEffect Hook",
                        duration: "14 min",
                        content:
                            "useEffect runs side effects after render. Common uses: fetching data, subscribing to events, setting up timers. The dependency array controls when it runs: [] runs once, [value] runs when value changes, no array runs every render. Return a cleanup function to cancel subscriptions or timers.",
                        keyPoints: [
                            "useEffect(() => { ... }, [deps])",
                            "Empty deps [] runs once on mount",
                            "Return cleanup for subscriptions",
                            "Avoid infinite loops with correct deps",
                        ],
                        example:
                            "useEffect(() => {\n  document.title = `Count: ${count}`;\n}, [count]);",
                        expectedOutput:
                            "The browser tab title updates whenever count changes.",
                        practiceTask:
                            "Use useEffect to fetch data from an API when a component mounts and display it.",
                    },
                ],
            },
            {
                id: "react-ch-3",
                title: "Routing and Lists",
                description: "Build multi-page apps and render dynamic lists.",
                lessons: [
                    {
                        id: "react-l-7",
                        title: "Rendering Lists",
                        duration: "10 min",
                        content:
                            "Use Array.map to render lists of elements. Always provide a unique key prop: key={item.id}. Keys help React identify which items changed, were added, or were removed. Without keys, React re-renders the whole list inefficiently.",
                        keyPoints: [
                            "Use map to render list items",
                            "Always provide unique key",
                            "Key helps React optimize updates",
                            "Do not use array index as key if items reorder",
                        ],
                        example:
                            "function List() {\n  const items = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }];\n  return (\n    <ul>\n      {items.map(item => <li key={item.id}>{item.name}</li>)}\n    </ul>\n  );\n}",
                        expectedOutput:
                            "A list with two items: A and B.",
                        practiceTask:
                            "Render a list of five products with name, price, and a unique key.",
                    },
                    {
                        id: "react-l-8",
                        title: "Conditional Rendering",
                        duration: "10 min",
                        content:
                            "Conditionally render UI using ternaries, &&, or if statements. Use {condition && <Component />} to render nothing when false. Use {condition ? <A /> : <B />} to render one thing or another. For more complex logic, use early returns.",
                        keyPoints: [
                            "condition && <Component /> for null render",
                            "condition ? <A /> : <B /> for alternatives",
                            "Early return for guard clauses",
                            "Avoid complex ternary chains",
                        ],
                        example:
                            "function Status({ loading }) {\n  if (loading) return <p>Loading...</p>;\n  return <p>Done!</p>;\n}",
                        expectedOutput:
                            "Shows 'Loading...' when loading is true, otherwise 'Done!'.",
                        practiceTask:
                            "Create a component that shows different messages based on whether a user is logged in.",
                    },
                    {
                        id: "react-l-9",
                        title: "React Router Basics",
                        duration: "14 min",
                        content:
                            "React Router is the standard routing library. Wrap your app in BrowserRouter. Define routes with <Routes> and <Route path='/about' element={<About />} />. Navigate with <Link> or useNavigate(). Read route params with useParams(). This enables multi-page SPAs.",
                        keyPoints: [
                            "Wrap app in <BrowserRouter>",
                            "Define <Route path='/' element={<Home />} />",
                            "Use <Link to='/about'> for navigation",
                            "useParams() reads dynamic route segments",
                        ],
                        example:
                            "<BrowserRouter>\n  <Routes>\n    <Route path='/' element={<Home />} />\n    <Route path='/about' element={<About />} />\n    <Route path='/user/:id' element={<User />} />\n  </Routes>\n</BrowserRouter>",
                        expectedOutput:
                            "Multiple pages navigable via links. /user/123 passes id=123 to User.",
                        practiceTask:
                            "Set up three routes (Home, About, Contact) with a navigation bar linking between them.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  NODE.JS — 3 chapters, 9 lessons                                    */
    /* ================================================================== */
    nodejs: {
        courseSlug: "nodejs",
        courseTitle: "Node.js",
        description:
            "Run JavaScript on the server. Learn modules, file system, HTTP, and Express.",
        chapters: [
            {
                id: "node-ch-1",
                title: "Node.js Fundamentals",
                description: "Understand Node and write your first server script.",
                lessons: [
                    {
                        id: "node-l-1",
                        title: "What is Node.js?",
                        duration: "10 min",
                        content:
                            "Node.js is a JavaScript runtime built on Chrome's V8 engine. It lets you run JavaScript outside the browser — on servers, CLI tools, and more. Node uses an event-driven, non-blocking I/O model that makes it efficient for I/O-heavy applications. npm (Node Package Manager) gives access to millions of packages.",
                        keyPoints: [
                            "Node.js runs JavaScript on the server",
                            "Built on V8 (Chrome's JS engine)",
                            "Non-blocking I/O model",
                            "npm — the package manager",
                        ],
                        example:
                            "// hello.js\nconsole.log('Hello from Node!');\n\n// Run: node hello.js",
                        expectedOutput:
                            "Prints 'Hello from Node!' in the terminal.",
                        practiceTask:
                            "Install Node.js, create a hello.js file, and run it with `node hello.js`.",
                    },
                    {
                        id: "node-l-2",
                        title: "Modules and require",
                        duration: "12 min",
                        content:
                            "Node uses CommonJS modules by default: require() to import and module.exports to export. Node also supports ES modules via .mjs files or package.json type:module. Built-in modules include fs (file system), path, http, os, and crypto.",
                        keyPoints: [
                            "require('./file') imports a module",
                            "module.exports = ... exports",
                            "Built-in modules: fs, path, http, os",
                            "ES modules supported via .mjs",
                        ],
                        example:
                            "// math.js\nmodule.exports = { add: (a, b) => a + b };\n\n// app.js\nconst { add } = require('./math');\nconsole.log(add(2, 3)); // 5",
                        expectedOutput:
                            "Logs 5 to the terminal.",
                        practiceTask:
                            "Create a math.js module exporting add and multiply. Use it in app.js.",
                    },
                    {
                        id: "node-l-3",
                        title: "NPM and package.json",
                        duration: "10 min",
                        content:
                            "npm is the package manager for JavaScript. `npm init` creates a package.json with metadata and dependencies. `npm install package-name` adds a dependency. `npm install -D package-name` adds a dev dependency. Scripts in package.json run via `npm run script-name`.",
                        keyPoints: [
                            "package.json describes your project",
                            "npm install adds dependencies",
                            "npm install -D adds dev dependencies",
                            "npm run start runs scripts",
                        ],
                        example:
                            "// package.json\n{\n  'name': 'my-app',\n  'scripts': { 'start': 'node index.js' },\n  'dependencies': { 'express': '^4.18.0' }\n}",
                        expectedOutput:
                            "Running `npm start` executes `node index.js`.",
                        practiceTask:
                            "Create a new Node project with npm init and install express.",
                    },
                ],
            },
            {
                id: "node-ch-2",
                title: "File System and HTTP",
                description: "Read and write files, and build a simple HTTP server.",
                lessons: [
                    {
                        id: "node-l-4",
                        title: "The File System (fs)",
                        duration: "12 min",
                        content:
                            "The fs module reads and writes files. Use fs.readFileSync for synchronous reads, fs.readFile with callbacks for async, and fs.promises.readFile for promises. Write with writeFile. Check exists with fs.existsSync. Always handle errors.",
                        keyPoints: [
                            "fs.readFile / fs.readFileSync",
                            "fs.writeFile / fs.writeFileSync",
                            "fs.promises for async/await",
                            "Handle errors — files may not exist",
                        ],
                        example:
                            "const fs = require('fs');\nfs.writeFileSync('test.txt', 'Hello');\nconst content = fs.readFileSync('test.txt', 'utf8');\nconsole.log(content);",
                        expectedOutput:
                            "Writes 'Hello' to test.txt, reads it back, and logs 'Hello'.",
                        practiceTask:
                            "Read a file and log its character count. Create one if it doesn't exist.",
                    },
                    {
                        id: "node-l-5",
                        title: "HTTP Server",
                        duration: "14 min",
                        content:
                            "The built-in http module lets you create web servers. Create with http.createServer((req, res) => { ... }). Set status code and headers, then send a body with res.end. Listen on a port with server.listen(3000).",
                        keyPoints: [
                            "http.createServer((req, res) => {})",
                            "res.writeHead(200, {'Content-Type': 'text/plain'})",
                            "res.end('Hello') sends the body",
                            "server.listen(3000) starts listening",
                        ],
                        example:
                            "const http = require('http');\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, { 'Content-Type': 'text/plain' });\n  res.end('Hello from Node!');\n});\nserver.listen(3000, () => console.log('Server running on port 3000'));",
                        expectedOutput:
                            "Visiting http://localhost:3000 shows 'Hello from Node!'.",
                        practiceTask:
                            "Create an HTTP server that responds differently to '/' and '/about' paths.",
                    },
                    {
                        id: "node-l-6",
                        title: "Express Framework",
                        duration: "14 min",
                        content:
                            "Express is the most popular Node.js web framework. It simplifies routing, middleware, and request handling. Install with npm install express. Create an app with express(). Define routes with app.get, app.post, etc. Use app.use for middleware. Start with app.listen(3000).",
                        keyPoints: [
                            "npm install express",
                            "app.get('/path', (req, res) => res.send('Hi'))",
                            "Middleware: app.use((req, res, next) => ...)",
                            "app.listen(3000) starts the server",
                        ],
                        example:
                            "const express = require('express');\nconst app = express();\napp.use(express.json());\n\napp.get('/', (req, res) => res.send('Home'));\napp.get('/api/users', (req, res) => res.json([{ id: 1, name: 'Alice' }]));\n\napp.listen(3000, () => console.log('Running on 3000'));",
                        expectedOutput:
                            "GET / returns 'Home'. GET /api/users returns JSON with a user.",
                        practiceTask:
                            "Build an Express app with three routes returning JSON for users, posts, and comments.",
                    },
                ],
            },
            {
                id: "node-ch-3",
                title: "Express Routing and Middleware",
                description: "Structure bigger apps with routers and middleware.",
                lessons: [
                    {
                        id: "node-l-7",
                        title: "Routers",
                        duration: "12 min",
                        content:
                            "Use express.Router() to split routes into separate files. Mount routers with app.use('/api', usersRouter). This keeps code organized as apps grow. Each router can have its own middleware and route paths.",
                        keyPoints: [
                            "express.Router() creates a mini-app",
                            "app.use('/api', router) mounts it",
                            "Split routes by resource",
                            "Routers inherit middleware from parent",
                        ],
                        example:
                            "// routes/users.js\nconst router = require('express').Router();\nrouter.get('/', (req, res) => res.json([{ id: 1 }]));\nmodule.exports = router;\n\n// index.js\napp.use('/api/users', require('./routes/users'));",
                        expectedOutput:
                            "GET /api/users returns the users list from the router.",
                        practiceTask:
                            "Create two routers (users and posts) and mount them at /api/users and /api/posts.",
                    },
                    {
                        id: "node-l-8",
                        title: "Middleware",
                        duration: "12 min",
                        content:
                            "Middleware functions run before route handlers. They receive (req, res, next). Call next() to continue. Middleware runs in order. Common uses: logging, authentication, parsing bodies, setting headers, error handling. Error middleware has four args: (err, req, res, next).",
                        keyPoints: [
                            "(req, res, next) signature",
                            "Call next() to continue",
                            "Run in registration order",
                            "Error middleware: (err, req, res, next)",
                        ],
                        example:
                            "app.use((req, res, next) => {\n  console.log(`${req.method} ${req.url}`);\n  next();\n});\n\napp.use((err, req, res, next) => {\n  console.error(err);\n  res.status(500).json({ error: err.message });\n});",
                        expectedOutput:
                            "Every request is logged. Errors return 500 with a message.",
                        practiceTask:
                            "Add logging middleware and an error handler to an Express app.",
                    },
                    {
                        id: "node-l-9",
                        title: "REST API Basics",
                        duration: "14 min",
                        content:
                            "REST APIs use HTTP verbs (GET, POST, PUT, DELETE) on resources. GET /users lists users. POST /users creates one. GET /users/:id reads one. PUT /users/:id updates. DELETE /users/:id removes. Return proper status codes: 200 OK, 201 Created, 400 Bad Request, 404 Not Found, 500 Internal Error.",
                        keyPoints: [
                            "GET reads, POST creates, PUT updates, DELETE removes",
                            "Use :id params for single resources",
                            "Return proper HTTP status codes",
                            "JSON responses with res.json()",
                        ],
                        example:
                            "const users = [];\napp.get('/users', (req, res) => res.json(users));\napp.post('/users', (req, res) => {\n  const user = { id: Date.now(), ...req.body };\n  users.push(user);\n  res.status(201).json(user);\n});",
                        expectedOutput:
                            "GET /users lists all users. POST /users creates and returns a new user.",
                        practiceTask:
                            "Build a full CRUD API for tasks with GET, POST, PUT, and DELETE endpoints.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  EXPRESS.JS — 3 chapters, 9 lessons                                 */
    /* ================================================================== */
    expressjs: {
        courseSlug: "expressjs",
        courseTitle: "Express.js",
        description:
            "Build REST APIs with Express. Learn routing, middleware, and production patterns.",
        chapters: [
            {
                id: "express-ch-1",
                title: "Express Basics",
                description: "Set up your first Express app and write routes.",
                lessons: [
                    {
                        id: "express-l-1",
                        title: "Setting Up Express",
                        duration: "10 min",
                        content:
                            "Express is a minimal Node.js framework. Install with npm install express. Create app with const express = require('express'); const app = express();. Enable JSON body parsing with app.use(express.json()). Start the server with app.listen(3000).",
                        keyPoints: [
                            "npm install express",
                            "const app = express()",
                            "app.use(express.json())",
                            "app.listen(3000)",
                        ],
                        example:
                            "const express = require('express');\nconst app = express();\napp.use(express.json());\napp.listen(3000, () => console.log('Server up'));",
                        expectedOutput:
                            "Logs 'Server up' and starts listening on port 3000.",
                        practiceTask:
                            "Set up a minimal Express app with JSON parsing and a single '/' route.",
                    },
                    {
                        id: "express-l-2",
                        title: "Routes",
                        duration: "12 min",
                        content:
                            "Express routes map HTTP methods and paths to handlers. app.get('/path', handler). Use :param for dynamic segments: app.get('/users/:id', (req, res) => { const id = req.params.id; }). Handlers receive req (request) and res (response) objects.",
                        keyPoints: [
                            "app.get, app.post, app.put, app.delete",
                            "req.params for :id segments",
                            "req.query for ?a=1&b=2",
                            "req.body for JSON payloads",
                        ],
                        example:
                            "app.get('/users/:id', (req, res) => {\n  res.json({ id: req.params.id });\n});",
                        expectedOutput:
                            "GET /users/42 returns { id: '42' }.",
                        practiceTask:
                            "Create routes for GET /users, GET /users/:id, POST /users, DELETE /users/:id.",
                    },
                    {
                        id: "express-l-3",
                        title: "Response Methods",
                        duration: "10 min",
                        content:
                            "Express provides response helpers: res.send (text or HTML), res.json (JSON), res.status (set status), res.sendFile (serve files), res.redirect (redirect). Chain them: res.status(201).json(user).",
                        keyPoints: [
                            "res.send('text')",
                            "res.json(obj) for JSON",
                            "res.status(404).json({ error })",
                            "res.redirect('/login')",
                        ],
                        example:
                            "app.get('/old', (req, res) => res.redirect('/new'));\napp.get('/new', (req, res) => res.status(200).send('Welcome'));",
                        expectedOutput:
                            "GET /old redirects to /new. GET /new returns 'Welcome'.",
                        practiceTask:
                            "Create three routes that use send, json, and redirect responses.",
                    },
                ],
            },
            {
                id: "express-ch-2",
                title: "Middleware and Validation",
                description: "Add logging, authentication, and validation layers.",
                lessons: [
                    {
                        id: "express-l-4",
                        title: "Custom Middleware",
                        duration: "12 min",
                        content:
                            "Middleware runs between request and response. Define with (req, res, next) => { ... }. Call next() to continue. Use app.use() to attach globally or inline on a specific route. Great for logging, timing, auth, and header setting.",
                        keyPoints: [
                            "(req, res, next) => {} signature",
                            "Call next() to continue",
                            "app.use() attaches globally",
                            "Attach inline for a single route",
                        ],
                        example:
                            "function logger(req, res, next) {\n  console.log(`${req.method} ${req.url}`);\n  next();\n}\napp.use(logger);",
                        expectedOutput:
                            "Every request logs method and URL before the handler runs.",
                        practiceTask:
                            "Write a middleware that adds a `requestTime` property to every request.",
                    },
                    {
                        id: "express-l-5",
                        title: "Authentication Middleware",
                        duration: "14 min",
                        content:
                            "Protect routes with auth middleware. Check for a JWT in headers. Verify with jsonwebtoken. If valid, attach user to req and call next(). If not, return 401. Apply to protected routes: app.get('/profile', requireAuth, handler).",
                        keyPoints: [
                            "Check Authorization header for JWT",
                            "jwt.verify(token, secret)",
                            "Return 401 if invalid",
                            "Attach user to req for later access",
                        ],
                        example:
                            "function requireAuth(req, res, next) {\n  const token = req.headers.authorization?.split(' ')[1];\n  if (!token) return res.status(401).json({ error: 'No token' });\n  try {\n    req.user = jwt.verify(token, process.env.JWT_SECRET);\n    next();\n  } catch {\n    res.status(401).json({ error: 'Invalid token' });\n  }\n}",
                        expectedOutput:
                            "Requests without a valid token get 401. Valid tokens pass through.",
                        practiceTask:
                            "Add JWT authentication middleware to a protected /profile route.",
                    },
                    {
                        id: "express-l-6",
                        title: "Error Handling",
                        duration: "12 min",
                        content:
                            "Express has built-in error handling. Throw or pass errors to next(err). Define error middleware with four params: (err, req, res, next). Return consistent JSON: { error: '...' }. Log errors for debugging.",
                        keyPoints: [
                            "next(err) passes to error handler",
                            "Error middleware has 4 args",
                            "Return consistent error JSON",
                            "Log errors with stack trace",
                        ],
                        example:
                            "app.get('/users/:id', async (req, res, next) => {\n  try {\n    const user = await findUser(req.params.id);\n    if (!user) return res.status(404).json({ error: 'Not found' });\n    res.json(user);\n  } catch (err) {\n    next(err);\n  }\n});\napp.use((err, req, res, next) => {\n  console.error(err);\n  res.status(500).json({ error: 'Server error' });\n});",
                        expectedOutput:
                            "Errors bubble to the middleware and return a consistent 500 response.",
                        practiceTask:
                            "Add an error handler that returns 404 for unknown routes and 500 for errors.",
                    },
                ],
            },
            {
                id: "express-ch-3",
                title: "API Patterns",
                description: "Structure REST APIs cleanly for real apps.",
                lessons: [
                    {
                        id: "express-l-7",
                        title: "RESTful Resources",
                        duration: "12 min",
                        content:
                            "REST resources follow a pattern. Collection: GET /users, POST /users. Item: GET /users/:id, PUT /users/:id, DELETE /users/:id. Use nouns, not verbs. Use plural names for collections. Return consistent JSON shapes: { data: ..., error: ... }.",
                        keyPoints: [
                            "Nouns for URLs, plural for collections",
                            "GET /items, POST /items, GET /items/:id",
                            "PUT updates, DELETE removes",
                            "Consistent response shapes",
                        ],
                        example:
                            "app.get('/items', (req, res) => res.json({ data: items }));\napp.post('/items', (req, res) => {\n  const item = { id: ++nextId, ...req.body };\n  items.push(item);\n  res.status(201).json({ data: item });\n});",
                        expectedOutput:
                            "GET /items returns all items. POST creates one and returns 201 with the item.",
                        practiceTask:
                            "Design REST endpoints for a todo list resource (list, get, create, update, delete).",
                    },
                    {
                        id: "express-l-8",
                        title: "Pagination and Filtering",
                        duration: "12 min",
                        content:
                            "Pagination limits and offsets results. Parse ?page=1&limit=10 from req.query. Slice the array. Return metadata: { data, page, total }. Filtering uses query params: ?category=books&sort=price. Build query objects dynamically.",
                        keyPoints: [
                            "?page=1&limit=10 for pagination",
                            "req.query holds query params",
                            "Return total, page, limit metadata",
                            "Sort by any field via ?sort=",
                        ],
                        example:
                            "app.get('/items', (req, res) => {\n  const page = +req.query.page || 1;\n  const limit = +req.query.limit || 10;\n  const start = (page - 1) * limit;\n  res.json({\n    data: items.slice(start, start + limit),\n    page,\n    total: items.length,\n  });\n});",
                        expectedOutput:
                            "Returns a slice of items per page along with metadata.",
                        practiceTask:
                            "Add pagination and sorting to an existing list endpoint.",
                    },
                    {
                        id: "express-l-9",
                        title: "File Uploads",
                        duration: "14 min",
                        content:
                            "Handle file uploads with multer middleware. Configure storage with diskStorage. Accept single or multiple files with upload.single('file') or upload.array('files'). Access uploaded file info from req.file or req.files. Store file paths in your database.",
                        keyPoints: [
                            "npm install multer",
                            "upload.single('file') for one file",
                            "upload.array('files') for multiple",
                            "req.file contains path, size, mimetype",
                        ],
                        example:
                            "const multer = require('multer');\nconst upload = multer({ dest: 'uploads/' });\napp.post('/upload', upload.single('file'), (req, res) => {\n  res.json({ path: req.file.path });\n});",
                        expectedOutput:
                            "POST /upload saves the file and returns its path.",
                        practiceTask:
                            "Add a file upload endpoint that accepts a single image and returns the file size.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  PHP — 3 chapters, 9 lessons                                        */
    /* ================================================================== */
    php: {
        courseSlug: "php",
        courseTitle: "PHP",
        description:
            "Learn server-side scripting with PHP. Variables, forms, databases, and web apps.",
        chapters: [
            {
                id: "php-ch-1",
                title: "PHP Basics",
                description: "Write your first PHP script and understand syntax.",
                lessons: [
                    {
                        id: "php-l-1",
                        title: "What is PHP?",
                        duration: "10 min",
                        content:
                            "PHP is a server-side scripting language used to build dynamic web pages. PHP runs on the server and produces HTML that browsers display. It is embedded in HTML with <?php ... ?>. PHP powers many popular platforms (WordPress, Drupal) and works with MySQL for databases.",
                        keyPoints: [
                            "PHP runs on the server",
                            "Embedded in HTML with <?php ?>",
                            "Powers WordPress and many web apps",
                            "Works with MySQL for data",
                        ],
                        example:
                            "<?php\n  echo 'Hello from PHP!';\n?>",
                        expectedOutput:
                            "The server outputs 'Hello from PHP!' to the browser.",
                        practiceTask:
                            "Install PHP, create a hello.php file with an echo statement, and run it with `php hello.php`.",
                    },
                    {
                        id: "php-l-2",
                        title: "Variables and Types",
                        duration: "12 min",
                        content:
                            "PHP variables start with $: $name = 'Alice'. Types include string, int, float, boolean, array, null, object. PHP is dynamically typed. Concatenate strings with . : 'Hello ' . $name. Use double quotes to interpolate: \"Hello $name\".",
                        keyPoints: [
                            "Variables start with $",
                            "string, int, float, bool, array",
                            "Concatenate with . — 'a' . 'b'",
                            "Double quotes interpolate variables",
                        ],
                        example:
                            "<?php\n  $name = 'Alice';\n  $age = 25;\n  echo \"Hello, $name! You are $age years old.\";\n?>",
                        expectedOutput:
                            "Browser shows 'Hello, Alice! You are 25 years old.'",
                        practiceTask:
                            "Create variables for name, age, and city and print an introduction.",
                    },
                    {
                        id: "php-l-3",
                        title: "Control Flow",
                        duration: "10 min",
                        content:
                            "PHP has if/else, switch, for, while, foreach. foreach is used to iterate arrays. Use if ($age >= 18) { ... } else { ... }. Loops: for ($i = 0; $i < 5; $i++) { echo $i; }. foreach ($items as $item) { echo $item; }.",
                        keyPoints: [
                            "if / else / elseif",
                            "foreach for arrays",
                            "for ($i = 0; $i < n; $i++)",
                            "switch for exact value checks",
                        ],
                        example:
                            "<?php\n  $fruits = ['apple', 'banana', 'mango'];\n  foreach ($fruits as $fruit) {\n    echo \"<li>$fruit</li>\";\n  }\n?>",
                        expectedOutput:
                            "A list of three fruits rendered as list items.",
                        practiceTask:
                            "Write a foreach loop that prints the squares of numbers 1 to 5.",
                    },
                ],
            },
            {
                id: "php-ch-2",
                title: "Functions and Arrays",
                description: "Organize code with functions and work with arrays.",
                lessons: [
                    {
                        id: "php-l-4",
                        title: "Functions",
                        duration: "10 min",
                        content:
                            "Define functions with function name($params) { ... }. Return values with return. Functions can have default parameter values and type hints: function add(int $a, int $b): int. PHP also has many built-in functions like strlen, str_replace, and array_map.",
                        keyPoints: [
                            "function name($param) { return ...; }",
                            "Default params: function greet($name = 'Guest')",
                            "Type hints: function add(int $a, int $b)",
                            "Built-ins: strlen, str_replace, strtoupper",
                        ],
                        example:
                            "<?php\n  function greet($name = 'Guest') {\n    return \"Hello, $name!\";\n  }\n  echo greet('Alice');\n?>",
                        expectedOutput:
                            "Prints 'Hello, Alice!'",
                        practiceTask:
                            "Write a function that takes two numbers and returns their product.",
                    },
                    {
                        id: "php-l-5",
                        title: "Arrays",
                        duration: "12 min",
                        content:
                            "PHP arrays hold multiple values. Indexed arrays: $arr = [1, 2, 3]. Associative: $user = ['name' => 'Alice', 'age' => 25]. Access with $user['name']. Common functions: count, array_push, array_pop, array_map, array_filter, array_merge, in_array.",
                        keyPoints: [
                            "Indexed arrays: [1, 2, 3]",
                            "Associative arrays: ['key' => 'value']",
                            "Access with $arr['key']",
                            "array_map, array_filter, count",
                        ],
                        example:
                            "<?php\n  $user = ['name' => 'Alice', 'age' => 25];\n  echo $user['name']; // Alice\n  $prices = [10, 20, 30];\n  $doubled = array_map(fn($p) => $p * 2, $prices);\n  print_r($doubled);\n?>",
                        expectedOutput:
                            "Prints 'Alice' and [20, 40, 60].",
                        practiceTask:
                            "Create an associative array of three products with name and price, then loop and print each.",
                    },
                    {
                        id: "php-l-6",
                        title: "Form Handling",
                        duration: "12 min",
                        content:
                            "PHP receives form data in $_GET and $_POST superglobals. Access with $_POST['field']. Always validate and sanitize input. Use htmlspecialchars to prevent XSS. Check $_SERVER['REQUEST_METHOD'] to know the request type.",
                        keyPoints: [
                            "$_POST['name'] reads POST data",
                            "$_GET for query params",
                            "Validate and sanitize all input",
                            "htmlspecialchars for XSS protection",
                        ],
                        example:
                            "<?php\n  if ($_SERVER['REQUEST_METHOD'] === 'POST') {\n    $name = htmlspecialchars($_POST['name'] ?? '');\n    echo \"Hello, $name!\";\n  }\n?>\n<form method='POST'>\n  <input name='name' required>\n  <button type='submit'>Send</button>\n</form>",
                        expectedOutput:
                            "The form submits via POST. PHP reads and displays the submitted name.",
                        practiceTask:
                            "Build a form that submits an email and displays it sanitized after submission.",
                    },
                ],
            },
            {
                id: "php-ch-3",
                title: "PHP and MySQL",
                description: "Connect to a database and perform CRUD operations.",
                lessons: [
                    {
                        id: "php-l-7",
                        title: "Database Connection",
                        duration: "12 min",
                        content:
                            "Connect to MySQL using PDO or mysqli. PDO is preferred for modern apps. Use a try/catch to handle connection errors. Store credentials in environment variables — never hardcode them.",
                        keyPoints: [
                            "PDO is the modern PHP database layer",
                            "new PDO('mysql:host=localhost;dbname=app', $user, $pass)",
                            "Wrap in try/catch for errors",
                            "Use environment variables for credentials",
                        ],
                        example:
                            "<?php\n  try {\n    $pdo = new PDO('mysql:host=localhost;dbname=app', 'root', '');\n    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);\n    echo 'Connected';\n  } catch (PDOException $e) {\n    echo 'Failed: ' . $e->getMessage();\n  }\n?>",
                        expectedOutput:
                            "Prints 'Connected' if the database is reachable.",
                        practiceTask:
                            "Set up a MySQL database and connect to it with PDO.",
                    },
                    {
                        id: "php-l-8",
                        title: "CRUD with PDO",
                        duration: "14 min",
                        content:
                            "Use prepared statements to insert, select, update, and delete. Prepare: $stmt = $pdo->prepare('INSERT INTO users (name) VALUES (?)'); Execute with values: $stmt->execute([$name]). Fetch with $stmt->fetch() or $stmt->fetchAll(). Prepared statements prevent SQL injection.",
                        keyPoints: [
                            "Always use prepared statements",
                            "prepare() + execute() for safe queries",
                            "fetch() returns one row",
                            "fetchAll() returns all rows",
                        ],
                        example:
                            "<?php\n  $stmt = $pdo->prepare('INSERT INTO users (name, email) VALUES (?, ?)');\n  $stmt->execute(['Alice', 'alice@example.com']);\n  $stmt = $pdo->query('SELECT * FROM users');\n  $users = $stmt->fetchAll(PDO::FETCH_ASSOC);\n  print_r($users);\n?>",
                        expectedOutput:
                            "Inserts a user and prints the list of all users.",
                        practiceTask:
                            "Create CRUD endpoints: insert a product, fetch all, update one, delete one.",
                    },
                    {
                        id: "php-l-9",
                        title: "Sessions and Login",
                        duration: "12 min",
                        content:
                            "Sessions store data across requests for a user. Start a session with session_start(). Store with $_SESSION['user_id'] = $id. Sessions end when the user logs out or the session times out. Use password_hash to store passwords securely and password_verify to check them.",
                        keyPoints: [
                            "session_start() before output",
                            "$_SESSION stores per-user data",
                            "password_hash / password_verify for passwords",
                            "session_destroy() logs out",
                        ],
                        example:
                            "<?php\n  session_start();\n  if ($_POST['email'] === 'alice@example.com' && password_verify($_POST['password'], $hash)) {\n    $_SESSION['user'] = 'alice';\n    header('Location: /dashboard');\n  }\n?>",
                        expectedOutput:
                            "On successful login, the user is redirected to /dashboard with a session set.",
                        practiceTask:
                            "Build a login page that checks credentials against a users table and starts a session.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  LARAVEL — 3 chapters, 9 lessons                                    */
    /* ================================================================== */
    laravel: {
        courseSlug: "laravel",
        courseTitle: "Laravel",
        description:
            "Modern PHP framework. Learn routing, Eloquent ORM, Blade, and build full apps.",
        chapters: [
            {
                id: "laravel-ch-1",
                title: "Getting Started",
                description: "Set up Laravel and understand its structure.",
                lessons: [
                    {
                        id: "laravel-l-1",
                        title: "Installing Laravel",
                        duration: "10 min",
                        content:
                            "Laravel is a modern PHP framework. Install with composer create-project laravel/laravel my-app. The project structure includes app/, routes/, resources/, database/. Run php artisan serve to start the dev server on http://localhost:8000.",
                        keyPoints: [
                            "composer create-project laravel/laravel my-app",
                            "php artisan serve starts the server",
                            "Key folders: app/, routes/, resources/, database/",
                            ".env holds configuration",
                        ],
                        example:
                            "composer create-project laravel/laravel my-app\ncd my-app\nphp artisan serve",
                        expectedOutput:
                            "A Laravel app running at http://localhost:8000.",
                        practiceTask:
                            "Create a new Laravel project and visit it in the browser.",
                    },
                    {
                        id: "laravel-l-2",
                        title: "Routing",
                        duration: "12 min",
                        content:
                            "Routes live in routes/web.php. Define with Route::get('/path', [Controller::class, 'method']) or Route::get('/path', fn() => 'response'). Routes accept parameters: Route::get('/users/{id}', fn($id) => $id). Use route names and middleware.",
                        keyPoints: [
                            "Routes in routes/web.php",
                            "Route::get/post/put/delete",
                            "Route params: {id}",
                            "Route::redirect, named routes",
                        ],
                        example:
                            "Route::get('/', fn() => view('welcome'));\nRoute::get('/users/{id}', fn($id) => \"User $id\");\nRoute::get('/about', [PageController::class, 'about']);",
                        expectedOutput:
                            "Three routes responding to /, /users/{id}, and /about.",
                        practiceTask:
                            "Create three routes: /, /about, and /contact, each returning a simple view.",
                    },
                    {
                        id: "laravel-l-3",
                        title: "Controllers",
                        duration: "10 min",
                        content:
                            "Controllers group related route handlers. Generate with php artisan make:controller UserController. Methods in controllers handle requests. Inject Request and return responses: return view('users.index') or return response()->json($data).",
                        keyPoints: [
                            "php artisan make:controller NameController",
                            "Public methods handle routes",
                            "Return view, JSON, or redirect",
                            "Use dependency injection",
                        ],
                        example:
                            "// app/Http/Controllers/UserController.php\npublic function index() {\n  return view('users.index', ['users' => User::all()]);\n}",
                        expectedOutput:
                            "GET /users renders the users.index view with all users.",
                        practiceTask:
                            "Create a PostController with index and show methods and wire them to routes.",
                    },
                ],
            },
            {
                id: "laravel-ch-2",
                title: "Eloquent ORM",
                description: "Work with the database using Laravel's built-in ORM.",
                lessons: [
                    {
                        id: "laravel-l-4",
                        title: "Models and Migrations",
                        duration: "12 min",
                        content:
                            "Models represent database tables. Generate with php artisan make:model Post -m. Migrations define the table schema. Create columns in the migration file (up method) then run php artisan migrate. Eloquent handles the actual DB queries.",
                        keyPoints: [
                            "php artisan make:model Post -m",
                            "Migrations define table structure",
                            "php artisan migrate applies them",
                            "Models map to tables automatically",
                        ],
                        example:
                            "// migration\nSchema::create('posts', function (Blueprint $table) {\n  $table->id();\n  $table->string('title');\n  $table->text('body');\n  $table->timestamps();\n});",
                        expectedOutput:
                            "A posts table is created in the database.",
                        practiceTask:
                            "Create a Post model with title and body columns and migrate the table.",
                    },
                    {
                        id: "laravel-l-5",
                        title: "CRUD with Eloquent",
                        duration: "14 min",
                        content:
                            "Eloquent makes CRUD easy. Create: Post::create(['title' => 'Hello']). Read: Post::all(), Post::find($id). Update: $post->update([...]). Delete: $post->delete(). Eloquent supports where, orderBy, and relationships.",
                        keyPoints: [
                            "Post::create([...]) inserts",
                            "Post::all() returns all",
                            "Post::find($id) returns one",
                            "$post->update([...]) updates",
                        ],
                        example:
                            "$post = Post::create(['title' => 'Hello', 'body' => 'World']);\n$all = Post::all();\n$post->update(['title' => 'Updated']);\n$post->delete();",
                        expectedOutput:
                            "Creates, reads, updates, and deletes posts in the database.",
                        practiceTask:
                            "Build a controller with index, store, update, and destroy methods using Eloquent.",
                    },
                    {
                        id: "laravel-l-6",
                        title: "Relationships",
                        duration: "14 min",
                        content:
                            "Eloquent supports relationships: hasOne, hasMany, belongsTo, belongsToMany. Define a method on the model: public function posts() { return $this->hasMany(Post::class); }. Access related data: $user->posts. Eager load with with('posts') to prevent N+1 queries.",
                        keyPoints: [
                            "hasMany, belongsTo, hasOne, belongsToMany",
                            "Access related: $user->posts",
                            "Eager load with ->with('posts')",
                            "Avoid N+1 queries",
                        ],
                        example:
                            "// User model\npublic function posts() {\n  return $this->hasMany(Post::class);\n}\n// Usage\n$user = User::with('posts')->find(1);\nforeach ($user->posts as $post) { ... }",
                        expectedOutput:
                            "The user's posts are loaded in one query, not N queries.",
                        practiceTask:
                            "Add a Post→Comment hasMany relationship and load a post with its comments.",
                    },
                ],
            },
            {
                id: "laravel-ch-3",
                title: "Blade and Authentication",
                description: "Build templates and add user login.",
                lessons: [
                    {
                        id: "laravel-l-7",
                        title: "Blade Templates",
                        duration: "12 min",
                        content:
                            "Blade is Laravel's templating engine. Files live in resources/views/ with .blade.php extension. Use {{ $variable }} to echo escaped values. Control flow: @if, @foreach, @forelse. Layouts: @extends('layouts.app'), @yield('content'), @section('content'). Includes: @include('partials.nav').",
                        keyPoints: [
                            "Blade files end with .blade.php",
                            "{{ $var }} escapes output",
                            "@if, @foreach, @forelse",
                            "@extends, @yield, @section for layouts",
                        ],
                        example:
                            "{{-- resources/views/users.blade.php --}}\n@extends('layouts.app')\n@section('content')\n  <h1>Users</h1>\n  @foreach ($users as $user)\n    <p>{{ $user->name }}</p>\n  @endforeach\n@endsection",
                        expectedOutput:
                            "A layout-rendered page with a list of user names.",
                        practiceTask:
                            "Create a Blade layout with a navbar and a content section, then use it in a page.",
                    },
                    {
                        id: "laravel-l-8",
                        title: "Authentication",
                        duration: "14 min",
                        content:
                            "Laravel has built-in authentication. Use Laravel Breeze for scaffolding: composer require laravel/breeze --dev && php artisan breeze:install. Breeze gives you login, register, password reset. Or use Laravel Fortify for API-based auth. Protect routes with auth middleware: Route::middleware('auth')->group(...).",
                        keyPoints: [
                            "Laravel Breeze scaffolds auth",
                            "Route::middleware('auth') protects routes",
                            "Auth::user() gets current user",
                            "Auth::logout() ends session",
                        ],
                        example:
                            "// Install Breeze\ncomposer require laravel/breeze --dev\nphp artisan breeze:install\nphp artisan migrate\n\n// Protect routes\nRoute::middleware('auth')->group(function () {\n  Route::get('/dashboard', [DashboardController::class, 'index']);\n});",
                        expectedOutput:
                            "Login and register pages work. /dashboard requires login.",
                        practiceTask:
                            "Install Breeze and add a protected /dashboard route.",
                    },
                    {
                        id: "laravel-l-9",
                        title: "Testing with PHPUnit",
                        duration: "10 min",
                        content:
                            "Laravel ships with PHPUnit and its own testing helpers. Write feature tests in tests/Feature/. Test routes and responses: $this->get('/')->assertStatus(200). Test forms: $this->post('/users', [...])->assertRedirect(). Use RefreshDatabase to reset the DB.",
                        keyPoints: [
                            "Tests live in tests/Feature/",
                            "$this->get('/')->assertStatus(200)",
                            "$this->post(...)->assertRedirect()",
                            "RefreshDatabase resets tables per test",
                        ],
                        example:
                            "public function test_home_page_loads() {\n  $this->get('/')->assertStatus(200);\n}\n\npublic function test_user_can_create_post() {\n  $this->post('/posts', ['title' => 'Test'])\n    ->assertRedirect('/posts');\n}",
                        expectedOutput:
                            "Tests pass with `php artisan test`.",
                        practiceTask:
                            "Write a feature test that verifies a POST request creates a record.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  FULL STACK DEVELOPMENT — 3 chapters, 9 lessons                     */
    /* ================================================================== */
    "full-stack-development": {
        courseSlug: "full-stack-development",
        courseTitle: "Full Stack Development",
        description:
            "Build complete applications from database to UI. Frontend + backend + deployment.",
        chapters: [
            {
                id: "fs-ch-1",
                title: "Foundations",
                description: "Understand what full stack means and plan a project.",
                lessons: [
                    {
                        id: "fs-l-1",
                        title: "What is Full Stack Development?",
                        duration: "10 min",
                        content:
                            "Full stack development means working on both the frontend (what users see) and the backend (the server, database, APIs). A full stack developer can build an entire application — UI, business logic, data storage, and deployment. Popular stacks include MERN (MongoDB, Express, React, Node) and LAMP (Linux, Apache, MySQL, PHP).",
                        keyPoints: [
                            "Frontend = UI (React, Vue, HTML/CSS)",
                            "Backend = server (Node, Python, PHP)",
                            "Database = storage (SQL, MongoDB)",
                            "MERN, LAMP are common stacks",
                        ],
                        example:
                            "// Full stack architecture\nBrowser (React) <-> API (Express) <-> Database (MongoDB)",
                        expectedOutput:
                            "A working mental model of how the pieces connect.",
                        practiceTask:
                            "Draw a diagram of a full stack app showing client, server, and database.",
                    },
                    {
                        id: "fs-l-2",
                        title: "Project Setup",
                        duration: "12 min",
                        content:
                            "Full stack projects have two parts: frontend and backend. Common structure: root/frontend/ and root/backend/. Each has its own package.json. Use Vite for the frontend, Node for the backend. Configure CORS on the backend so the frontend (different origin) can call APIs.",
                        keyPoints: [
                            "Split into frontend/ and backend/ folders",
                            "Frontend: Vite + React",
                            "Backend: Node + Express",
                            "Enable CORS for cross-origin requests",
                        ],
                        example:
                            "// backend: enable CORS\nconst cors = require('cors');\napp.use(cors({ origin: 'http://localhost:5173' }));",
                        expectedOutput:
                            "Frontend can fetch from backend without CORS errors.",
                        practiceTask:
                            "Create a full stack scaffold with one frontend and one backend folder.",
                    },
                    {
                        id: "fs-l-3",
                        title: "Designing the Data Flow",
                        duration: "12 min",
                        content:
                            "Before writing code, design how data flows. User interacts with UI → frontend sends request → backend validates → database stores or returns data → backend responds → frontend updates UI. Draw this for your feature before coding.",
                        keyPoints: [
                            "Plan: UI action → API call → DB → response → UI update",
                            "Sketch each API endpoint and payload",
                            "Define validation rules on the backend",
                            "Handle loading and error states on the frontend",
                        ],
                        example:
                            "POST /api/todos → { title: 'Buy milk' }\nBackend validates title → saves to DB → returns { id, title, done: false }",
                        expectedOutput:
                            "A clear design for how data moves through your app.",
                        practiceTask:
                            "Design the API for a task manager: endpoints, request shapes, and response shapes.",
                    },
                ],
            },
            {
                id: "fs-ch-2",
                title: "Connecting Frontend and Backend",
                description: "Fetch data, handle auth, and manage state.",
                lessons: [
                    {
                        id: "fs-l-4",
                        title: "Fetching from the API",
                        duration: "12 min",
                        content:
                            "Use fetch or axios in React to call the backend. Handle three states: loading, success, error. Use useEffect to fetch on mount. Set loading true before fetch, false after. Catch errors and display them to the user.",
                        keyPoints: [
                            "fetch(`${API_URL}/todos`) returns a Promise",
                            "Track loading, data, error states",
                            "Use useEffect with deps",
                            "Always handle errors",
                        ],
                        example:
                            "const [todos, setTodos] = useState([]);\nconst [loading, setLoading] = useState(true);\nuseEffect(() => {\n  fetch('/api/todos')\n    .then(r => r.json())\n    .then(setTodos)\n    .catch(console.error)\n    .finally(() => setLoading(false));\n}, []);",
                        expectedOutput:
                            "The component fetches todos on mount and shows loading until done.",
                        practiceTask:
                            "Create a component that fetches and displays a list of users from a mock API.",
                    },
                    {
                        id: "fs-l-5",
                        title: "JWT Authentication",
                        duration: "14 min",
                        content:
                            "Authentication uses JWTs. Login: frontend sends email/password → backend checks → returns JWT → frontend stores it in localStorage → every request sends Authorization: Bearer <token>. Backend middleware verifies tokens. Logout removes the token.",
                        keyPoints: [
                            "Login returns a JWT",
                            "Store token in localStorage (or cookie)",
                            "Send Authorization: Bearer <token>",
                            "Backend verifies token per request",
                        ],
                        example:
                            "// Login\nconst res = await fetch('/api/auth/login', {\n  method: 'POST',\n  body: JSON.stringify({ email, password }),\n  headers: { 'Content-Type': 'application/json' },\n});\nconst { token } = await res.json();\nlocalStorage.setItem('token', token);\n\n// Authenticated request\nfetch('/api/todos', {\n  headers: { Authorization: `Bearer ${token}` },\n});",
                        expectedOutput:
                            "User logs in, token is saved, and authenticated requests succeed.",
                        practiceTask:
                            "Add login and a protected route that requires the JWT.",
                    },
                    {
                        id: "fs-l-6",
                        title: "State Management",
                        duration: "12 min",
                        content:
                            "As apps grow, state management matters. Use useState for local state, useContext for shared state (auth, theme), or Redux/Zustand for complex apps. Fetch state to server using libraries like React Query or SWR. Keep global state minimal — only what multiple components need.",
                        keyPoints: [
                            "useState for component state",
                            "useContext for shared state",
                            "React Query for server state",
                            "Avoid global state unless necessary",
                        ],
                        example:
                            "const AuthContext = createContext(null);\nfunction AuthProvider({ children }) {\n  const [user, setUser] = useState(null);\n  return (\n    <AuthContext.Provider value={{ user, setUser }}>\n      {children}\n    </AuthContext.Provider>\n  );\n}",
                        expectedOutput:
                            "Any component can read and set the current user from context.",
                        practiceTask:
                            "Add an AuthContext that stores the logged-in user and provides login/logout.",
                    },
                ],
            },
            {
                id: "fs-ch-3",
                title: "Shipping Your App",
                description: "Deploy the frontend and backend to production.",
                lessons: [
                    {
                        id: "fs-l-7",
                        title: "Environment Variables",
                        duration: "10 min",
                        content:
                            "Never hardcode secrets. Use environment variables: .env files for local dev, and platform-provided env vars in production. On Vite, use VITE_ prefix for frontend variables. On the backend, use process.env.VAR. Never commit .env files to git.",
                        keyPoints: [
                            "Use .env for secrets locally",
                            "Vite: VITE_ prefix for client vars",
                            "Backend: process.env.VAR",
                            "Never commit .env to git",
                        ],
                        example:
                            "// .env (never commit)\nDATABASE_URL=mongodb://...\nJWT_SECRET=supersecret\n\n// Vite\nconst API_URL = import.meta.env.VITE_API_URL;",
                        expectedOutput:
                            "Secrets stay out of the codebase and are set per environment.",
                        practiceTask:
                            "Move all secrets to a .env file and add .env to .gitignore.",
                    },
                    {
                        id: "fs-l-8",
                        title: "Deploying Frontend",
                        duration: "12 min",
                        content:
                            "Deploy a React app to Vercel or Netlify. Both auto-build from GitHub. Connect your repo, set env vars in the dashboard, and deploy. Vite apps build to dist/. Configure SPA rewrites so client-side routes work on refresh.",
                        keyPoints: [
                            "Push to GitHub first",
                            "Vercel/Netlify auto-deploy on push",
                            "Set VITE_API_URL to the deployed backend",
                            "Add SPA rewrite rule for client routes",
                        ],
                        example:
                            "// vercel.json\n{ \"rewrites\": [{ \"source\": \"/(.*)\", \"destination\": \"/index.html\" }] }",
                        expectedOutput:
                            "Frontend is live on a public URL and refreshes work on any route.",
                        practiceTask:
                            "Deploy a React app to Vercel and verify all routes work after refresh.",
                    },
                    {
                        id: "fs-l-9",
                        title: "Deploying Backend",
                        duration: "14 min",
                        content:
                            "Deploy a Node backend to Render, Railway, or Fly.io. Set environment variables in the dashboard. The build command runs `npm install`. The start command runs `node index.js`. Configure CORS to allow the frontend origin. Use a managed database (MongoDB Atlas, PostgreSQL on Railway).",
                        keyPoints: [
                            "Use Render/Railway/Fly.io for Node",
                            "Set env vars in the dashboard",
                            "Start command: node index.js",
                            "Allow frontend origin in CORS",
                        ],
                        example:
                            "// Render config\nbuild: npm install\nstart: node index.js\nenv: MONGO_URI, JWT_SECRET, FRONTEND_URL",
                        expectedOutput:
                            "Backend is live on a public URL. Frontend can call it.",
                        practiceTask:
                            "Deploy a Node/Express API to Render and connect it to your deployed frontend.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  PYTHON — 3 chapters, 9 lessons (representative full course)        */
    /* ================================================================== */
    python: {
        courseSlug: "python",
        courseTitle: "Python",
        description:
            "Learn Python from scratch. Variables, functions, data structures, and OOP.",
        chapters: [
            {
                id: "py-ch-1",
                title: "Python Basics",
                description: "Install Python and write your first programs.",
                lessons: [
                    {
                        id: "py-l-1",
                        title: "What is Python?",
                        duration: "10 min",
                        content:
                            "Python is a beginner-friendly, general-purpose programming language. It's used for web development, data science, AI, automation, and more. Python emphasizes readability — its syntax is clean and close to English.",
                        keyPoints: [
                            "Python is beginner-friendly and versatile",
                            "Used for web, data, AI, automation",
                            "Clean, readable syntax",
                            "Interpreted — no compilation step",
                        ],
                        example:
                            "print('Hello, NEXORA!')\nname = 'Alice'\nprint(f'Welcome, {name}!')",
                        expectedOutput:
                            "Prints 'Hello, NEXORA!' and 'Welcome, Alice!'.",
                        practiceTask:
                            "Install Python and write a program that prints your name and age.",
                    },
                    {
                        id: "py-l-2",
                        title: "Variables and Data Types",
                        duration: "12 min",
                        content:
                            "Python variables don't need type declarations. Types include int, float, str, bool, list, dict, tuple, set, None. Use type() to check. Strings are immutable; lists are mutable.",
                        keyPoints: [
                            "No type declaration: x = 5",
                            "Types: int, float, str, bool, list, dict",
                            "Use f-strings for formatting",
                            "None is Python's null",
                        ],
                        example:
                            "name = 'Alice'        # str\nage = 25              # int\nprice = 19.99         # float\nis_student = True     # bool\nprint(f'{name} is {age}.')",
                        expectedOutput:
                            "Prints 'Alice is 25.'",
                        practiceTask:
                            "Create variables for name, age, and city, then print an f-string combining them.",
                    },
                    {
                        id: "py-l-3",
                        title: "Control Flow",
                        duration: "12 min",
                        content:
                            "Use if/elif/else for conditions. Indentation matters in Python — 4 spaces per block. Loops: for iterates over sequences, while runs until a condition is false. break exits a loop; continue skips to the next iteration.",
                        keyPoints: [
                            "if/elif/else for branches",
                            "Indentation defines blocks",
                            "for item in list: iterates",
                            "while condition: loops until False",
                        ],
                        example:
                            "for i in range(1, 4):\n    print(i)\n\nage = 20\nif age >= 18:\n    print('Adult')\nelse:\n    print('Minor')",
                        expectedOutput:
                            "Prints 1, 2, 3, then 'Adult'.",
                        practiceTask:
                            "Write a loop that prints all even numbers from 1 to 20.",
                    },
                ],
            },
            {
                id: "py-ch-2",
                title: "Functions and Data Structures",
                description: "Organize code and work with collections.",
                lessons: [
                    {
                        id: "py-l-4",
                        title: "Functions",
                        duration: "12 min",
                        content:
                            "Define with def name(params): return value. Functions can have default params and keyword arguments. Return multiple values as a tuple. Use *args for variable positional args, **kwargs for keyword args.",
                        keyPoints: [
                            "def name(params): return value",
                            "Default params: def f(x=1)",
                            "*args, **kwargs for flexibility",
                            "Multiple returns via tuples",
                        ],
                        example:
                            "def greet(name, greeting='Hello'):\n    return f'{greeting}, {name}!'\n\nprint(greet('Alice'))\nprint(greet('Bob', 'Hi'))",
                        expectedOutput:
                            "Prints 'Hello, Alice!' and 'Hi, Bob!'",
                        practiceTask:
                            "Write a function that takes a list of numbers and returns their sum.",
                    },
                    {
                        id: "py-l-5",
                        title: "Lists and Tuples",
                        duration: "12 min",
                        content:
                            "Lists are ordered, mutable collections. Tuples are ordered, immutable. Use indexing [0], slicing [1:3], append, extend, insert, pop, remove. List comprehensions create lists concisely: [x*2 for x in nums].",
                        keyPoints: [
                            "Lists: [1, 2, 3] — mutable",
                            "Tuples: (1, 2, 3) — immutable",
                            "List comprehensions: [x*2 for x in nums]",
                            "append, extend, pop, sort",
                        ],
                        example:
                            "nums = [1, 2, 3, 4]\nsquares = [n * n for n in nums]\nprint(squares)  # [1, 4, 9, 16]",
                        expectedOutput:
                            "Prints [1, 4, 9, 16].",
                        practiceTask:
                            "Create a list of names and use a comprehension to make all of them uppercase.",
                    },
                    {
                        id: "py-l-6",
                        title: "Dictionaries",
                        duration: "12 min",
                        content:
                            "Dictionaries store key-value pairs. Create with {}. Access via dict['key'] or dict.get('key', default). Common methods: keys(), values(), items(), update(). Dictionaries are the most important Python data structure for real apps.",
                        keyPoints: [
                            "dict = {'key': 'value'}",
                            "dict.get('key', default) is safer than []",
                            "items() returns key-value pairs",
                            "Dictionaries are O(1) lookup",
                        ],
                        example:
                            "user = {'name': 'Alice', 'age': 25}\nprint(user['name'])       # Alice\nprint(user.get('email', 'none'))  # none\nfor k, v in user.items():\n    print(k, v)",
                        expectedOutput:
                            "Prints 'Alice', 'none', and each key-value pair.",
                        practiceTask:
                            "Create a dict of five students and their scores, then find the highest score.",
                    },
                ],
            },
            {
                id: "py-ch-3",
                title: "Object-Oriented Python",
                description: "Organize complex programs with classes.",
                lessons: [
                    {
                        id: "py-l-7",
                        title: "Classes and Objects",
                        duration: "14 min",
                        content:
                            "Classes bundle data and behavior. Define with class Name: __init__(self) sets up attributes. Methods are functions inside classes that take self. Create instances by calling the class. Use self to access attributes and methods.",
                        keyPoints: [
                            "class Name: defines a class",
                            "__init__(self) initializes instances",
                            "Methods access self",
                            "Create instances: obj = Name()",
                        ],
                        example:
                            "class User:\n    def __init__(self, name, email):\n        self.name = name\n        self.email = email\n\n    def greet(self):\n        return f'Hi, {self.name}'\n\nu = User('Alice', 'a@b.com')\nprint(u.greet())",
                        expectedOutput:
                            "Prints 'Hi, Alice'.",
                        practiceTask:
                            "Create a Product class with name, price, and a method to display info.",
                    },
                    {
                        id: "py-l-8",
                        title: "Inheritance",
                        duration: "12 min",
                        content:
                            "Inheritance lets a class reuse another's code. class Admin(User): extends User. Call super().__init__() in the subclass to use the parent's constructor. Override methods for custom behavior. Python supports multiple inheritance but use it sparingly.",
                        keyPoints: [
                            "class Child(Parent): extends",
                            "super().__init__() calls parent init",
                            "Override methods for custom behavior",
                            "Prefer composition over inheritance",
                        ],
                        example:
                            "class User:\n    def __init__(self, name):\n        self.name = name\n    def role(self):\n        return 'user'\n\nclass Admin(User):\n    def role(self):\n        return 'admin'\n\nprint(Admin('Alice').role())",
                        expectedOutput:
                            "Prints 'admin'.",
                        practiceTask:
                            "Create a Vehicle base class and Car/Motorcycle subclasses that override a method.",
                    },
                    {
                        id: "py-l-9",
                        title: "Modules and Packages",
                        duration: "10 min",
                        content:
                            "Split code into modules (single .py files) and packages (folders with __init__.py). Import with import module or from module import name. Use if __name__ == '__main__': to run code only when executed directly. Organize large projects into packages.",
                        keyPoints: [
                            "One .py file = one module",
                            "Packages are folders with __init__.py",
                            "import module or from module import name",
                            "if __name__ == '__main__' guard",
                        ],
                        example:
                            "# math_utils.py\ndef add(a, b):\n    return a + b\n\n# app.py\nfrom math_utils import add\nprint(add(2, 3))",
                        expectedOutput:
                            "Prints 5.",
                        practiceTask:
                            "Split a program into two modules: one with helper functions, one that imports and uses them.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  SQL — 3 chapters, 9 lessons                                        */
    /* ================================================================== */
    sql: {
        courseSlug: "sql",
        courseTitle: "SQL",
        description:
            "Query and manage relational databases. SELECT, JOINs, and data modeling.",
        chapters: [
            {
                id: "sql-ch-1",
                title: "SQL Basics",
                description: "Write your first queries and understand tables.",
                lessons: [
                    {
                        id: "sql-l-1",
                        title: "What is SQL?",
                        duration: "10 min",
                        content:
                            "SQL (Structured Query Language) is used to manage relational databases. Tables store data in rows and columns. SQL lets you create tables, insert data, and query it. It is used by MySQL, PostgreSQL, SQLite, SQL Server, and many others.",
                        keyPoints: [
                            "SQL = Structured Query Language",
                            "Data lives in tables (rows/columns)",
                            "Works across database systems",
                            "Declarative — describe what, not how",
                        ],
                        example:
                            "CREATE TABLE users (\n  id INTEGER PRIMARY KEY,\n  name VARCHAR(100),\n  email VARCHAR(100)\n);",
                        expectedOutput:
                            "A users table is created with three columns.",
                        practiceTask:
                            "Create a products table with id, name, price, and stock columns.",
                    },
                    {
                        id: "sql-l-2",
                        title: "SELECT Queries",
                        duration: "12 min",
                        content:
                            "SELECT retrieves data. SELECT * returns all columns. SELECT name, email returns only those. Add WHERE to filter. ORDER BY sorts results. LIMIT restricts the count. Combine: SELECT name FROM users WHERE active = 1 ORDER BY name LIMIT 10.",
                        keyPoints: [
                            "SELECT columns FROM table",
                            "WHERE filters rows",
                            "ORDER BY sorts (ASC or DESC)",
                            "LIMIT caps the number of rows",
                        ],
                        example:
                            "SELECT name, email\nFROM users\nWHERE active = 1\nORDER BY name ASC\nLIMIT 5;",
                        expectedOutput:
                            "Returns the name and email of up to 5 active users, sorted alphabetically.",
                        practiceTask:
                            "Write a query that returns the names of the top 3 most expensive products.",
                    },
                    {
                        id: "sql-l-3",
                        title: "Filtering with WHERE",
                        duration: "12 min",
                        content:
                            "WHERE filters rows by conditions. Use =, !=, <, >, <=, >=. Combine with AND, OR, NOT. Use IN for a set of values, LIKE for pattern matching, BETWEEN for ranges, IS NULL for null checks.",
                        keyPoints: [
                            "WHERE condition filters",
                            "AND/OR/NOT combine conditions",
                            "IN ('a', 'b') checks sets",
                            "LIKE 'A%' matches patterns",
                        ],
                        example:
                            "SELECT name, price\nFROM products\nWHERE price BETWEEN 100 AND 500\n  AND name LIKE 'A%';",
                        expectedOutput:
                            "Products priced 100–500 whose names start with A.",
                        practiceTask:
                            "Write a query that returns users whose email ends with '@gmail.com'.",
                    },
                ],
            },
            {
                id: "sql-ch-2",
                title: "Modifying Data",
                description: "Insert, update, and delete records.",
                lessons: [
                    {
                        id: "sql-l-4",
                        title: "INSERT",
                        duration: "10 min",
                        content:
                            "INSERT adds rows. INSERT INTO table (col1, col2) VALUES (v1, v2);. Insert multiple rows in one statement. Use RETURNING id (Postgres) or LAST_INSERT_ID() (MySQL) to get the new id.",
                        keyPoints: [
                            "INSERT INTO table (cols) VALUES (vals)",
                            "Multiple rows: VALUES (...), (...)",
                            "Use column list explicitly",
                            "Default values apply for omitted columns",
                        ],
                        example:
                            "INSERT INTO users (name, email)\nVALUES ('Alice', 'alice@example.com'),\n       ('Bob', 'bob@example.com');",
                        expectedOutput:
                            "Two new users are inserted.",
                        practiceTask:
                            "Insert three products into your products table in a single INSERT statement.",
                    },
                    {
                        id: "sql-l-5",
                        title: "UPDATE",
                        duration: "10 min",
                        content:
                            "UPDATE modifies existing rows. UPDATE table SET col = value WHERE condition;. Always include a WHERE — omitting it updates every row. Use RETURNING to see what changed (Postgres).",
                        keyPoints: [
                            "UPDATE table SET col = value WHERE ...",
                            "ALWAYS use WHERE",
                            "Omit WHERE = updates all rows (dangerous!)",
                            "Multiple columns: SET a = 1, b = 2",
                        ],
                        example:
                            "UPDATE products\nSET price = price * 1.1\nWHERE category = 'electronics';",
                        expectedOutput:
                            "All electronics prices are increased by 10%.",
                        practiceTask:
                            "Write an UPDATE that increases the stock of one specific product by 5.",
                    },
                    {
                        id: "sql-l-6",
                        title: "DELETE",
                        duration: "8 min",
                        content:
                            "DELETE removes rows. DELETE FROM table WHERE condition;. Again, ALWAYS use WHERE. TRUNCATE removes all rows faster but cannot be filtered. Be careful — deletes are hard to undo without backups.",
                        keyPoints: [
                            "DELETE FROM table WHERE condition",
                            "ALWAYS use WHERE",
                            "TRUNCATE = fast delete all rows",
                            "Back up before bulk deletes",
                        ],
                        example:
                            "DELETE FROM users WHERE active = 0;",
                        expectedOutput:
                            "All inactive users are removed.",
                        practiceTask:
                            "Write a DELETE that removes products with zero stock.",
                    },
                ],
            },
            {
                id: "sql-ch-3",
                title: "Joins and Aggregations",
                description: "Combine tables and summarize data.",
                lessons: [
                    {
                        id: "sql-l-7",
                        title: "JOINs",
                        duration: "14 min",
                        content:
                            "JOINs combine rows from two tables. INNER JOIN returns only matching rows. LEFT JOIN returns all left rows plus matches. RIGHT JOIN returns all right rows. FULL OUTER JOIN returns all rows. JOIN syntax: SELECT u.name, o.total FROM users u JOIN orders o ON o.user_id = u.id.",
                        keyPoints: [
                            "INNER JOIN: only matching rows",
                            "LEFT JOIN: all left + matches",
                            "RIGHT JOIN: all right + matches",
                            "ON specifies the join condition",
                        ],
                        example:
                            "SELECT users.name, orders.total\nFROM users\nJOIN orders ON orders.user_id = users.id;",
                        expectedOutput:
                            "A list of each user's name and their order total.",
                        practiceTask:
                            "Join products and orders to show which products each order contains.",
                    },
                    {
                        id: "sql-l-8",
                        title: "GROUP BY and Aggregates",
                        duration: "14 min",
                        content:
                            "Aggregate functions summarize data: COUNT, SUM, AVG, MIN, MAX. GROUP BY groups rows by one or more columns. HAVING filters groups (WHERE filters rows). Example: SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) > 5.",
                        keyPoints: [
                            "COUNT, SUM, AVG, MIN, MAX",
                            "GROUP BY groups rows",
                            "HAVING filters groups",
                            "Aggregates work with GROUP BY",
                        ],
                        example:
                            "SELECT category, COUNT(*) AS count, AVG(price) AS avg_price\nFROM products\nGROUP BY category\nHAVING COUNT(*) >= 3;",
                        expectedOutput:
                            "One row per category with at least 3 products, showing count and avg price.",
                        practiceTask:
                            "Write a query that returns the number of users per country, ordered by count descending.",
                    },
                    {
                        id: "sql-l-9",
                        title: "Subqueries and Indexes",
                        duration: "12 min",
                        content:
                            "Subqueries nest one query inside another. Use them in WHERE or FROM. Indexes speed up lookups on columns used in WHERE and JOIN. Create with CREATE INDEX idx_name ON table (column). Don't over-index — each index slows writes.",
                        keyPoints: [
                            "Subquery inside WHERE or FROM",
                            "CREATE INDEX speeds up reads",
                            "Every index slows writes",
                            "Index columns used in filters and joins",
                        ],
                        example:
                            "CREATE INDEX idx_orders_user_id ON orders (user_id);\n\nSELECT name FROM users\nWHERE id IN (SELECT user_id FROM orders WHERE total > 100);",
                        expectedOutput:
                            "The index speeds up lookups; the subquery returns users with high-value orders.",
                        practiceTask:
                            "Add an index to a frequently filtered column and rewrite a query using a subquery.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  GIT & GITHUB — 3 chapters, 9 lessons (representative tool course)  */
    /* ================================================================== */
    "git-github": {
        courseSlug: "git-github",
        courseTitle: "Git & GitHub",
        description:
            "Master version control with Git. Commit, branch, merge, and collaborate on GitHub.",
        chapters: [
            {
                id: "git-ch-1",
                title: "Git Basics",
                description: "Track your code changes with Git.",
                lessons: [
                    {
                        id: "git-l-1",
                        title: "What is Git?",
                        duration: "10 min",
                        content:
                            "Git is a version control system that tracks changes to your code. It lets you save snapshots, undo mistakes, collaborate, and work on features in parallel. Every developer uses Git daily.",
                        keyPoints: [
                            "Git tracks changes to files",
                            "Save snapshots with commits",
                            "Undo mistakes and collaborate",
                            "Standard for all development teams",
                        ],
                        example:
                            "git init\n# Creates a .git folder to start tracking",
                        expectedOutput:
                            "A .git directory exists; Git now tracks the project.",
                        practiceTask:
                            "Install Git, configure your name/email, and run `git init` in a new folder.",
                    },
                    {
                        id: "git-l-2",
                        title: "Basic Commands",
                        duration: "12 min",
                        content:
                            "The three core areas: working directory (your files), staging area (files to commit), repository (committed history). git status shows changes. git add stages files. git commit saves a snapshot with a message. git log shows the history.",
                        keyPoints: [
                            "git status shows changes",
                            "git add stages files",
                            "git commit -m 'message' saves a snapshot",
                            "git log shows history",
                        ],
                        example:
                            "git status\ngit add .\ngit commit -m 'Initial commit'\ngit log --oneline",
                        expectedOutput:
                            "A commit is saved with the message 'Initial commit' and visible in the log.",
                        practiceTask:
                            "Create a file, add it, commit with a message, then run git log to see it.",
                    },
                    {
                        id: "git-l-3",
                        title: "Undoing Changes",
                        duration: "10 min",
                        content:
                            "git restore <file> discards working changes. git restore --staged <file> unstages. git reset --soft HEAD~1 undoes last commit keeping changes. git reset --hard HEAD~1 undoes last commit discarding changes. git revert creates a new commit that undoes a specific one.",
                        keyPoints: [
                            "git restore <file> discards changes",
                            "git restore --staged unstages",
                            "git reset --soft keeps changes",
                            "git revert is safe for shared history",
                        ],
                        example:
                            "git restore app.js         # discard changes\ngit restore --staged app.js # unstage\ngit reset --soft HEAD~1      # undo commit, keep changes",
                        expectedOutput:
                            "The file is reset to its previous state.",
                        practiceTask:
                            "Make a change, discard it with git restore, and confirm it's gone.",
                    },
                ],
            },
            {
                id: "git-ch-2",
                title: "Branching and Merging",
                description: "Work on features safely and combine code.",
                lessons: [
                    {
                        id: "git-l-4",
                        title: "Branches",
                        duration: "12 min",
                        content:
                            "Branches let you work on features without breaking main. Create with git branch name or git checkout -b name (creates and switches). Switch with git checkout name or git switch name. List with git branch. Delete with git branch -d name.",
                        keyPoints: [
                            "git branch name — create a branch",
                            "git checkout -b name — create and switch",
                            "git switch name — switch branches",
                            "Main branch: main (or master)",
                        ],
                        example:
                            "git checkout -b feature/login\n# work on the feature\n# commit changes\ngit checkout main\ngit merge feature/login",
                        expectedOutput:
                            "The feature branch is merged into main.",
                        practiceTask:
                            "Create a feature branch, make a commit, then merge it back to main.",
                    },
                    {
                        id: "git-l-5",
                        title: "Merging and Conflicts",
                        duration: "14 min",
                        content:
                            "Merge brings another branch's changes into your current branch: git merge other-branch. When two branches edit the same lines, Git creates a conflict. Open the file, resolve the conflict markers (<<<<<<< ======= >>>>>>>), stage the resolved file, then commit.",
                        keyPoints: [
                            "git merge branch merges into current",
                            "Conflicts show markers in the file",
                            "Edit the file to resolve, then add + commit",
                            "git merge --abort cancels the merge",
                        ],
                        example:
                            "git merge feature/login\n# CONFLICT in app.js\n# Edit app.js to resolve\n# Remove the <<<<<<< ======= >>>>>>> markers\ngit add app.js\ngit commit",
                        expectedOutput:
                            "The merge completes with a resolved conflict.",
                        practiceTask:
                            "Create a conflict on purpose and resolve it by editing the file.",
                    },
                    {
                        id: "git-l-6",
                        title: "Rebase vs Merge",
                        duration: "10 min",
                        content:
                            "Both integrate changes. Merge creates a merge commit, preserving history. Rebase moves your commits on top of another branch, creating a linear history. Use rebase for local feature branches, merge for shared branches. Never rebase public/shared branches.",
                        keyPoints: [
                            "merge: preserves history with a merge commit",
                            "rebase: linear history, cleaner log",
                            "Rebase local branches only",
                            "Never rebase public branches",
                        ],
                        example:
                            "git checkout feature/login\ngit rebase main\ngit checkout main\ngit merge feature/login",
                        expectedOutput:
                            "The feature branch is rebased on top of main, then merged cleanly.",
                        practiceTask:
                            "Rebase a feature branch onto main and observe the linear history with git log.",
                    },
                ],
            },
            {
                id: "git-ch-3",
                title: "GitHub Collaboration",
                description: "Push, pull, and collaborate on remote repos.",
                lessons: [
                    {
                        id: "git-l-7",
                        title: "Remote Repositories",
                        duration: "12 min",
                        content:
                            "GitHub hosts remote repositories. Create a repo on GitHub, then connect locally with git remote add origin <url>. Push with git push -u origin main. Pull changes with git pull. Clone an existing repo with git clone <url>.",
                        keyPoints: [
                            "git remote add origin <url>",
                            "git push -u origin main (first push)",
                            "git push sends commits to GitHub",
                            "git pull fetches + merges remote changes",
                        ],
                        example:
                            "git remote add origin https://github.com/user/repo.git\ngit push -u origin main\ngit pull origin main",
                        expectedOutput:
                            "The local repo is synced with GitHub.",
                        practiceTask:
                            "Push a local repo to GitHub, clone it somewhere else, and pull changes.",
                    },
                    {
                        id: "git-l-8",
                        title: "Pull Requests",
                        duration: "12 min",
                        content:
                            "A pull request (PR) proposes merging one branch into another on GitHub. Push your feature branch, open a PR, request review, discuss changes, then merge. PRs enable code review and CI checks before merging to main.",
                        keyPoints: [
                            "Push branch, open PR on GitHub",
                            "Request reviews and discuss",
                            "CI runs tests on the PR",
                            "Merge button merges to main",
                        ],
                        example:
                            "git checkout -b feature/search\ngit push -u origin feature/search\n# Open PR on GitHub → request review → merge",
                        expectedOutput:
                            "A PR is opened, reviewed, and merged into main.",
                        practiceTask:
                            "Open a PR from a feature branch to main and merge it after review.",
                    },
                    {
                        id: "git-l-9",
                        title: "GitHub Actions Basics",
                        duration: "12 min",
                        content:
                            "GitHub Actions automates workflows: tests, builds, deployments. Workflows live in .github/workflows/*.yml. Trigger on push or PR. Define jobs with steps that run commands. Actions provide reusable steps (checkout, setup-node, etc.).",
                        keyPoints: [
                            "Workflows in .github/workflows/*.yml",
                            "Triggers: on push, pull_request",
                            "Steps run commands or use actions",
                            "Common: checkout, setup-node, run tests",
                        ],
                        example:
                            "name: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with: { node-version: 20 }\n      - run: npm install\n      - run: npm test",
                        expectedOutput:
                            "The workflow runs npm test on every push and PR.",
                        practiceTask:
                            "Add a GitHub Action that runs tests on every push to main.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  MACHINE LEARNING — 2 chapters, 6 lessons (representative)          */
    /* ================================================================== */
    "machine-learning": {
        courseSlug: "machine-learning",
        courseTitle: "Machine Learning",
        description:
            "Build ML models with scikit-learn. Regression, classification, and evaluation.",
        chapters: [
            {
                id: "ml-ch-1",
                title: "ML Fundamentals",
                description: "Understand what machine learning is and how it works.",
                lessons: [
                    {
                        id: "ml-l-1",
                        title: "What is Machine Learning?",
                        duration: "10 min",
                        content:
                            "Machine learning lets computers learn patterns from data without being explicitly programmed. Instead of writing rules, you give examples and the model learns the rules. Two main types: supervised (with labels) and unsupervised (without labels).",
                        keyPoints: [
                            "ML learns patterns from data",
                            "Supervised = labeled data",
                            "Unsupervised = unlabeled data",
                            "Model trained on examples, predicts on new data",
                        ],
                        example:
                            "from sklearn.linear_model import LinearRegression\nmodel = LinearRegression()\nmodel.fit([[1],[2],[3]], [2,4,6])\nprint(model.predict([[4]]))  # [8]",
                        expectedOutput:
                            "Prints [8] — the model learned y = 2x.",
                        practiceTask:
                            "Fit a linear regression to simple data and predict the next value.",
                    },
                    {
                        id: "ml-l-2",
                        title: "Supervised vs Unsupervised",
                        duration: "12 min",
                        content:
                            "Supervised learning uses labeled examples to predict outcomes: regression (predict a number) and classification (predict a category). Unsupervised learning finds structure in unlabeled data: clustering and dimensionality reduction.",
                        keyPoints: [
                            "Regression predicts numbers",
                            "Classification predicts categories",
                            "Clustering groups similar data",
                            "Dimensionality reduction compresses features",
                        ],
                        example:
                            "# Classification with sklearn\nfrom sklearn.ensemble import RandomForestClassifier\nclf = RandomForestClassifier()\nclf.fit(X_train, y_train)\npreds = clf.predict(X_test)",
                        expectedOutput:
                            "The classifier learns from training data and predicts categories for new data.",
                        practiceTask:
                            "Train a classifier on the Iris dataset and evaluate its accuracy.",
                    },
                    {
                        id: "ml-l-3",
                        title: "Train / Test Split",
                        duration: "10 min",
                        content:
                            "Never test on training data — that hides overfitting. Split data with train_test_split. Train on 80%, test on 20%. Evaluate on the test set to see real performance. For time series, use a chronological split.",
                        keyPoints: [
                            "Split data: train / test",
                            "train_test_split(X, y, test_size=0.2)",
                            "Test on unseen data to avoid overfitting",
                            "Use cross-validation for robust evaluation",
                        ],
                        example:
                            "from sklearn.model_selection import train_test_split\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)",
                        expectedOutput:
                            "Data is split 80/20 for training and testing.",
                        practiceTask:
                            "Split a dataset 80/20 and train a model on the training split.",
                    },
                ],
            },
            {
                id: "ml-ch-2",
                title: "Building Models",
                description: "Train, evaluate, and improve ML models.",
                lessons: [
                    {
                        id: "ml-l-4",
                        title: "Regression",
                        duration: "12 min",
                        content:
                            "Regression predicts continuous values. Linear regression fits a line. Metrics: MAE (mean absolute error), MSE (mean squared error), R² (variance explained). Use these to compare models.",
                        keyPoints: [
                            "LinearRegression fits a line",
                            "MAE, MSE, R² evaluate regression",
                            "R² close to 1 is good",
                            "Always predict on the test set",
                        ],
                        example:
                            "from sklearn.linear_model import LinearRegression\nfrom sklearn.metrics import mean_absolute_error\nmodel = LinearRegression().fit(X_train, y_train)\npreds = model.predict(X_test)\nprint('MAE:', mean_absolute_error(y_test, preds))",
                        expectedOutput:
                            "The MAE tells you the average prediction error.",
                        practiceTask:
                            "Predict house prices from size and rooms and evaluate MAE.",
                    },
                    {
                        id: "ml-l-5",
                        title: "Classification",
                        duration: "12 min",
                        content:
                            "Classification predicts categories. Logistic regression, decision trees, random forests, and SVM are common. Evaluate with accuracy, precision, recall, and F1. Confusion matrix shows per-class errors.",
                        keyPoints: [
                            "LogisticRegression for binary classification",
                            "Random forests for tabular data",
                            "Precision = TP / (TP + FP)",
                            "Recall = TP / (TP + FN)",
                        ],
                        example:
                            "from sklearn.metrics import accuracy_score, classification_report\npreds = clf.predict(X_test)\nprint('Accuracy:', accuracy_score(y_test, preds))\nprint(classification_report(y_test, preds))",
                        expectedOutput:
                            "Accuracy and a full report per class.",
                        practiceTask:
                            "Train a random forest on the Iris dataset and print its classification report.",
                    },
                    {
                        id: "ml-l-6",
                        title: "Feature Engineering",
                        duration: "12 min",
                        content:
                            "Features determine model quality. Handle missing values, encode categories (one-hot), scale numbers (StandardScaler), and create new features. A simple model with good features often beats a complex model with bad features.",
                        keyPoints: [
                            "Impute missing values",
                            "One-hot encode categories",
                            "StandardScaler for numeric features",
                            "Feature quality > model complexity",
                        ],
                        example:
                            "from sklearn.preprocessing import StandardScaler, OneHotEncoder\nscaler = StandardScaler()\nX_scaled = scaler.fit_transform(X)",
                        expectedOutput:
                            "Features are standardized for model training.",
                        practiceTask:
                            "Encode categorical columns with OneHotEncoder and scale numeric ones.",
                    },
                ],
            },
        ],
    },

    /* ================================================================== */
    /*  DOCKER — 2 chapters, 6 lessons (representative DevOps course)      */
    /* ================================================================== */
    docker: {
        courseSlug: "docker",
        courseTitle: "Docker",
        description:
            "Package apps in containers. Build images, run containers, use Compose.",
        chapters: [
            {
                id: "docker-ch-1",
                title: "Docker Basics",
                description: "Understand containers and build your first image.",
                lessons: [
                    {
                        id: "docker-l-1",
                        title: "What is Docker?",
                        duration: "10 min",
                        content:
                            "Docker packages an app and its dependencies into a container — a portable, isolated environment. Containers run consistently across machines: your laptop, CI, and production. That eliminates 'it works on my machine' problems.",
                        keyPoints: [
                            "Container = app + dependencies bundled",
                            "Runs identically everywhere",
                            "Lighter than VMs",
                            "Fixes 'works on my machine' issues",
                        ],
                        example:
                            "docker run hello-world",
                        expectedOutput:
                            "Docker pulls the hello-world image and prints a confirmation message.",
                        practiceTask:
                            "Install Docker and run `docker run hello-world`.",
                    },
                    {
                        id: "docker-l-2",
                        title: "Images and Containers",
                        duration: "12 min",
                        content:
                            "An image is a snapshot (like a class). A container is a running instance (like an object). List images with docker images. List containers with docker ps (running) or docker ps -a (all). Run a container: docker run <image>.",
                        keyPoints: [
                            "Image = template, Container = instance",
                            "docker images / docker ps",
                            "docker run starts a container",
                            "docker rm / docker rmi clean up",
                        ],
                        example:
                            "docker run -d -p 8080:80 nginx\ndocker ps",
                        expectedOutput:
                            "Nginx runs in the background on port 8080.",
                        practiceTask:
                            "Run nginx on port 8080 and visit http://localhost:8080.",
                    },
                    {
                        id: "docker-l-3",
                        title: "Dockerfiles",
                        duration: "14 min",
                        content:
                            "A Dockerfile defines how to build an image. Start with FROM a base image. COPY files in. RUN commands to install dependencies. CMD sets the default command. Build with docker build -t name . Then run: docker run name.",
                        keyPoints: [
                            "FROM base image",
                            "COPY files, RUN commands, CMD start",
                            "docker build -t name .",
                            "docker run name runs the image",
                        ],
                        example:
                            "FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install\nCOPY . .\nCMD ['node', 'index.js']",
                        expectedOutput:
                            "docker build creates an image. docker run starts the Node app.",
                        practiceTask:
                            "Write a Dockerfile for a Node app and build the image.",
                    },
                ],
            },
            {
                id: "docker-ch-2",
                title: "Compose and Deployment",
                description: "Run multi-container apps and ship them.",
                lessons: [
                    {
                        id: "docker-l-4",
                        title: "Docker Compose",
                        duration: "12 min",
                        content:
                            "Compose defines multi-container apps in a docker-compose.yml. Define services (api, db, frontend), ports, volumes, and env vars. Start everything with docker compose up. Stop with docker compose down.",
                        keyPoints: [
                            "docker-compose.yml defines services",
                            "docker compose up / down",
                            "Services: api, db, frontend",
                            "Volumes persist data between restarts",
                        ],
                        example:
                            "services:\n  api:\n    build: .\n    ports: ['3000:3000']\n    depends_on: [db]\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: example",
                        expectedOutput:
                            "docker compose up starts both api and db and they can talk to each other.",
                        practiceTask:
                            "Create a compose file with a Node app and a Postgres database.",
                    },
                    {
                        id: "docker-l-5",
                        title: "Volumes and Networks",
                        duration: "12 min",
                        content:
                            "Containers lose data when removed. Volumes persist data between runs. Define with -v name:/path in run, or volumes: in compose. Networks let containers find each other by name. The default network allows service names as hostnames.",
                        keyPoints: [
                            "Volumes persist data outside the container",
                            "-v mydata:/var/lib/data binds a volume",
                            "Networks: containers resolve by service name",
                            "Use volumes for databases",
                        ],
                        example:
                            "docker run -v pgdata:/var/lib/postgresql/data postgres:16",
                        expectedOutput:
                            "The Postgres data survives container restarts.",
                        practiceTask:
                            "Run Postgres with a named volume and verify data persists across restarts.",
                    },
                    {
                        id: "docker-l-6",
                        title: "Deploying Containers",
                        duration: "12 min",
                        content:
                            "Push images to a registry (Docker Hub, GitHub Container Registry). Log in with docker login. Tag: docker tag app user/app:1.0. Push: docker push user/app:1.0. On the server, pull and run. Or deploy via platforms like Fly.io, Railway, or Kubernetes.",
                        keyPoints: [
                            "docker login to a registry",
                            "docker tag / docker push",
                            "Server: docker pull + docker run",
                            "Kubernetes/Fly.io/Railway for production",
                        ],
                        example:
                            "docker tag myapp alice/myapp:1.0\ndocker push alice/myapp:1.0\n# On server: docker run -d -p 80:3000 alice/myapp:1.0",
                        expectedOutput:
                            "The image is available on the registry and runs on the server.",
                        practiceTask:
                            "Push an image to Docker Hub and run it on another machine.",
                    },
                ],
            },
        ],
    },
};

/* ------------------------------------------------------------------ */
/*  HELPER: get lesson data for a course by slug                       */
/* ------------------------------------------------------------------ */

export function getLessonDataByCourseSlug(slug) {
    return lessonData[slug] || null;
}

export function getChapterById(courseSlug, chapterId) {
    const course = lessonData[courseSlug];
    if (!course) return null;
    return course.chapters.find((c) => c.id === chapterId) || null;
}

export function getLessonById(courseSlug, lessonId) {
    const course = lessonData[courseSlug];
    if (!course) return null;
    for (const chapter of course.chapters) {
        const lesson = chapter.lessons.find((l) => l.id === lessonId);
        if (lesson) return lesson;
    }
    return null;
}

export function countCourseLessons(courseSlug) {
    const course = lessonData[courseSlug];
    if (!course) return 0;
    return course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
}

export default lessonData;
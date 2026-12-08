/* Content for the MOS Excel Associate (Office 2019) study site.
   Organized around the 5 official exam objective domains. */

const DOMAINS = [
  { id: "worksheets", name: "Manage Worksheets and Workbooks", short: "Worksheets & Workbooks" },
  { id: "cells", name: "Manage Data Cells and Ranges", short: "Cells & Ranges" },
  { id: "tables", name: "Manage Tables and Table Data", short: "Tables" },
  { id: "formulas", name: "Perform Operations with Formulas and Functions", short: "Formulas & Functions" },
  { id: "charts", name: "Manage Charts", short: "Charts" },
];

function domainName(id) {
  const d = DOMAINS.find((d) => d.id === id);
  return d ? d.short : id;
}

/* ---------------- Quiz question bank ---------------- */
const QUIZ_QUESTIONS = [
  // Worksheets & Workbooks
  { id: "w1", domain: "worksheets", q: "Which ribbon tab contains the Freeze Panes command?", options: ["Home", "View", "Insert", "Data"], correct: 1, explain: "Freeze Panes lives on the View tab, in the Window group." },
  { id: "w2", domain: "worksheets", q: "What does pressing Ctrl+G open?", options: ["Find and Replace", "Go To dialog", "General number format", "Grouping dialog"], correct: 1, explain: "Ctrl+G (or F5) opens the Go To dialog, letting you jump to a cell, range, or named range." },
  { id: "w3", domain: "worksheets", q: "Which workbook view shows exactly how a sheet will look when printed, including margins and headers?", options: ["Normal", "Page Layout", "Page Break Preview", "Outline"], correct: 1, explain: "Page Layout view renders the sheet with margins, headers/footers, and page boundaries visible." },
  { id: "w4", domain: "worksheets", q: "Before sharing a workbook externally, which tool checks for hidden personal information, comments, and metadata?", options: ["Compatibility Checker", "Document Inspector", "Accessibility Checker", "Protect Workbook"], correct: 1, explain: "File > Info > Check for Issues > Inspect Document runs the Document Inspector." },
  { id: "w5", domain: "worksheets", q: "Freezing panes at a selected cell keeps which area visible while you scroll?", options: ["Only the active cell", "Rows above and columns left of the selection", "The entire worksheet", "Only column A"], correct: 1, explain: "Freeze Panes locks the rows above and columns to the left of the selected cell." },
  { id: "w6", domain: "worksheets", q: "To stop a range of cells from printing across extra unwanted pages, you should set the:", options: ["Print Area", "Page Break", "Scale to Fit", "Print Titles"], correct: 0, explain: "Page Layout > Print Area > Set Print Area limits printing to a chosen range." },
  { id: "w7", domain: "worksheets", q: "What does Ctrl+Page Down do?", options: ["Moves to the last row", "Moves to the next worksheet tab", "Moves one screen down", "Collapses the ribbon"], correct: 1, explain: "Ctrl+Page Down (and Ctrl+Page Up) switches between worksheet tabs." },
  { id: "w8", domain: "worksheets", q: "To make the same column headings repeat at the top of every printed page, you configure:", options: ["Freeze Panes", "Print Titles", "Header & Footer", "Page Break Preview"], correct: 1, explain: "Page Layout > Print Titles > Rows to repeat at top repeats header rows on each printed page." },
  { id: "w9", domain: "worksheets", q: "Which file format is required to keep VBA macros in a workbook?", options: [".xlsx", ".xlsm", ".xltx", ".csv"], correct: 1, explain: "A macro-enabled workbook must be saved with the .xlsm extension." },
  { id: "w10", domain: "worksheets", q: "Splitting a window (View > Split) is most useful for:", options: ["Printing two copies at once", "Viewing two distant parts of the same sheet simultaneously", "Merging two workbooks", "Creating a new worksheet"], correct: 1, explain: "Split divides the window into scrollable panes so you can view different areas of the same sheet at once." },

  // Cells & Ranges
  { id: "c1", domain: "cells", q: "In Paste Special, which option pastes only the calculated results of formulas, not the formulas themselves?", options: ["Formulas", "Values", "Formats", "All except borders"], correct: 1, explain: "Paste Special > Values pastes the computed result as static data." },
  { id: "c2", domain: "cells", q: "Which tool quickly copies the formatting (but not the content) from one cell to another?", options: ["Format Painter", "Paste Special", "Cell Styles", "AutoFill"], correct: 0, explain: "Format Painter (Home tab) copies formatting only." },
  { id: "c3", domain: "cells", q: "Dragging the small square at the bottom-right corner of a selected cell to extend a series like 1, 2, 3... uses:", options: ["The fill handle (AutoFill)", "Flash Fill", "Format Painter", "Insert Cells"], correct: 0, explain: "Dragging the fill handle performs AutoFill, extending patterns or series." },
  { id: "c4", domain: "cells", q: "Merge & Center is found in which ribbon location?", options: ["Home > Alignment group", "Insert > Text group", "Page Layout > Arrange group", "View > Show group"], correct: 0, explain: "Merge & Center sits in the Alignment group on the Home tab." },
  { id: "c5", domain: "cells", q: "To automatically highlight all cells greater than a specific value, you would use:", options: ["Data Validation", "Conditional Formatting > Highlight Cells Rules", "Format Cells > Custom", "Freeze Panes"], correct: 1, explain: "Home > Conditional Formatting > Highlight Cells Rules > Greater Than applies this instantly." },
  { id: "c6", domain: "cells", q: "Which number format displays 1000 as $1,000.00?", options: ["General", "Number", "Currency", "Percentage"], correct: 2, explain: "Currency format adds the currency symbol, thousands separator, and decimals." },
  { id: "c7", domain: "cells", q: "To keep long text visible on multiple lines inside a single cell without changing the column width, enable:", options: ["Wrap Text", "Shrink to Fit", "Merge Cells", "AutoFit Column Width"], correct: 0, explain: "Wrap Text (Home > Alignment) wraps overflow text onto additional lines within the cell." },
  { id: "c8", domain: "cells", q: "Data bars, color scales, and icon sets are all types of:", options: ["Cell Styles", "Conditional Formatting", "Table Styles", "Themes"], correct: 1, explain: "They're all built-in Conditional Formatting rule types." },
  { id: "c9", domain: "cells", q: "The Transpose option in Paste Special does what?", options: ["Converts formulas to values", "Switches the orientation of rows and columns", "Reverses cell order", "Merges pasted cells"], correct: 1, explain: "Transpose flips pasted data so rows become columns and vice versa." },
  { id: "c10", domain: "cells", q: "What's the fastest way to insert a new blank row above the selected row?", options: ["Ctrl+Shift+'+' with the row selected", "Ctrl+N", "Alt+F4", "Ctrl+-"], correct: 0, explain: "Ctrl+Shift+'+' inserts cells/rows/columns; Ctrl+'-' deletes them." },

  // Tables
  { id: "t1", domain: "tables", q: "What is the keyboard shortcut to turn a selected range into a formatted Excel Table?", options: ["Ctrl+T", "Ctrl+K", "Ctrl+L", "Both Ctrl+T and Ctrl+L work"], correct: 3, explain: "Excel accepts both Ctrl+T and Ctrl+L to create a table from the current selection." },
  { id: "t2", domain: "tables", q: "Enabling the Total Row on a table adds:", options: ["A header row with filter buttons", "A row at the bottom for functions like SUM or AVERAGE", "A summary chart", "A row highlighting duplicates"], correct: 1, explain: "Table Design > Total Row appends an aggregate row with per-column function dropdowns." },
  { id: "t3", domain: "tables", q: "Where do you go to remove duplicate rows from a table?", options: ["Home > Editing > Find & Select", "Data tab > Remove Duplicates (or Table Design tab)", "View > Show", "Formulas > Defined Names"], correct: 1, explain: "Remove Duplicates is available on the Data tab and on the contextual Table Design tab." },
  { id: "t4", domain: "tables", q: "To sort data by more than one column at once (e.g., Region, then Sales descending), use:", options: ["AutoFilter dropdown only", "Data > Sort with Add Level", "Conditional Formatting", "Freeze Panes"], correct: 1, explain: "The Sort dialog (Data > Sort) lets you add multiple sort levels." },
  { id: "t5", domain: "tables", q: "Filter arrows in an Excel Table appear in the:", options: ["Total row", "Header row", "First data row", "Status bar"], correct: 1, explain: "Each header cell of a Table automatically gets a filter/sort dropdown." },
  { id: "t6", domain: "tables", q: "To turn a Table back into a plain range while keeping the formatting, use:", options: ["Table Design > Convert to Range", "Delete Table", "Remove Duplicates", "Ungroup"], correct: 0, explain: "Table Design > Tools > Convert to Range removes table functionality but keeps the styling." },
  { id: "t7", domain: "tables", q: "Alternating row colors on a table are controlled by which option?", options: ["Banded Rows (Table Style Options)", "Header Row", "Filter Button", "First Column"], correct: 0, explain: "Table Design > Table Style Options > Banded Rows toggles the striped row shading." },
  { id: "t8", domain: "tables", q: "To quickly filter a column for only its 10 highest values, use:", options: ["Sort Largest to Smallest", "AutoFilter > Number Filters > Top 10", "Conditional Formatting > Top/Bottom Rules", "Both B and C can accomplish similar goals"], correct: 3, explain: "AutoFilter's Top 10 hides other rows; Conditional Formatting's Top/Bottom Rules just highlights them — both relate to the skill of surfacing top values." },
  { id: "t9", domain: "tables", q: "Where do you rename a table for use in formulas (e.g., Table1 to SalesData)?", options: ["Table Design > Properties > Table Name", "Formulas > Name Manager only", "File > Options", "Home > Cell Styles"], correct: 0, explain: "The table name field sits in the Properties group on the Table Design tab (also editable via Name Manager)." },
  { id: "t10", domain: "tables", q: "A structured reference like Table1[Sales] is used to:", options: ["Refer to a table column by name in formulas", "Rename a table", "Apply conditional formatting", "Create a chart"], correct: 0, explain: "Structured references let formulas point to table columns by name instead of cell addresses." },

  // Formulas & Functions
  { id: "f1", domain: "formulas", q: "In the reference $A$1, the dollar signs make it a(n):", options: ["Relative reference", "Absolute reference", "Mixed reference", "Named range"], correct: 1, explain: "Dollar signs before both the column and row lock the reference completely — it won't change when copied." },
  { id: "f2", domain: "formulas", q: "Which function counts cells that meet exactly one condition?", options: ["COUNT", "COUNTA", "COUNTIF", "SUMIF"], correct: 2, explain: "COUNTIF(range, criteria) counts cells in a range matching a single condition." },
  { id: "f3", domain: "formulas", q: "Which function sums only the cells that meet one condition?", options: ["SUM", "SUMIF", "SUBTOTAL", "AGGREGATE"], correct: 1, explain: "SUMIF(range, criteria, sum_range) totals values where the condition is true." },
  { id: "f4", domain: "formulas", q: "While editing a formula, pressing F4 repeatedly does what to a selected cell reference?", options: ["Deletes it", "Cycles through relative/absolute/mixed reference styles", "Converts it to a named range", "Recalculates the workbook"], correct: 1, explain: "F4 cycles A1 → $A$1 → A$1 → $A1 → A1." },
  { id: "f5", domain: "formulas", q: "=IF(B2>=60,\"Pass\",\"Fail\") returns \"Pass\" when:", options: ["B2 is less than 60", "B2 equals exactly 59", "B2 is 60 or greater", "B2 is text"], correct: 2, explain: ">= includes the boundary value, so 60 and anything above returns \"Pass\"." },
  { id: "f6", domain: "formulas", q: "=LEFT(A1,3) returns:", options: ["The last 3 characters of A1", "The first 3 characters of A1", "The 3rd character of A1", "An error if A1 is a number"], correct: 1, explain: "LEFT(text, num_chars) extracts characters starting from the left." },
  { id: "f7", domain: "formulas", q: "Which function can join text from several cells with a chosen delimiter between each piece?", options: ["TEXTJOIN", "LEN", "TRIM", "PROPER"], correct: 0, explain: "TEXTJOIN(delimiter, ignore_empty, text1, ...) is built for combining text with a separator; CONCATENATE/& also join text but without a built-in delimiter argument." },
  { id: "f8", domain: "formulas", q: "To look up a value in the leftmost column of a table and return a value from another column in the same row, use:", options: ["HLOOKUP", "VLOOKUP", "INDEX only", "COUNTIF"], correct: 1, explain: "VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup]) searches the first column and returns a value from a specified column." },
  { id: "f9", domain: "formulas", q: "A key benefit of using a named range (e.g., =SUM(Sales)) instead of =SUM(B2:B20) is:", options: ["It calculates faster", "It makes formulas easier to read and maintain", "It's required for charts", "It removes the need for functions"], correct: 1, explain: "Named ranges make formula intent clear and automatically adjust references defined elsewhere." },
  { id: "f10", domain: "formulas", q: "In the formula =A1&\" \"&B1, the & symbol is the:", options: ["Comparison operator", "Concatenation operator", "Range operator", "Intersection operator"], correct: 1, explain: "& joins (concatenates) text strings and values together." },

  // Charts
  { id: "ch1", domain: "charts", q: "The fastest way to get Excel to suggest a chart type for your selected data is:", options: ["Insert > Recommended Charts", "Page Layout > Themes", "View > Chart Preview", "Data > Analyze"], correct: 0, explain: "Insert > Charts > Recommended Charts analyzes your data and suggests suitable chart types." },
  { id: "ch2", domain: "charts", q: "To quickly swap what's plotted on the category axis versus as separate series, use:", options: ["Chart Design > Switch Row/Column", "Format > Rotate", "Insert > Switch Axes", "Design > Change Colors"], correct: 0, explain: "Switch Row/Column (Chart Design tab) swaps how rows and columns of data are plotted." },
  { id: "ch3", domain: "charts", q: "Which chart type best shows how individual parts contribute to a whole at a single point in time?", options: ["Line chart", "Pie chart", "Scatter chart", "Stock chart"], correct: 1, explain: "Pie charts are designed to show proportions of a whole." },
  { id: "ch4", domain: "charts", q: "Which chart type is generally best for showing a trend over time?", options: ["Pie chart", "Line chart", "Doughnut chart", "Radar chart"], correct: 1, explain: "Line charts connect data points across a continuous axis like time, making trends easy to see." },
  { id: "ch5", domain: "charts", q: "To add accessible alt text describing a chart for screen reader users, you would:", options: ["Right-click the chart > Edit Alt Text", "Insert > Accessibility", "Format Cells > Alt", "Chart Design > Add Element > Alt Text"], correct: 0, explain: "Right-click a chart (or picture/shape) and choose Edit Alt Text to add a description." },
  { id: "ch6", domain: "charts", q: "To move a chart onto its own dedicated chart sheet, use:", options: ["Chart Design > Move Chart", "Format > Arrange > Bring to Front", "Insert > New Sheet", "Copy and paste into a new workbook"], correct: 0, explain: "Chart Design > Location > Move Chart lets you place it as an object on a sheet or as its own chart sheet." },
  { id: "ch7", domain: "charts", q: "The Chart Filters button (funnel icon) next to a selected chart lets you:", options: ["Change the chart's color theme", "Show or hide specific data series and categories", "Resize the chart", "Add a trendline"], correct: 1, explain: "Chart Filters lets you toggle which series/categories are actually plotted without deleting data." },
  { id: "ch8", domain: "charts", q: "After creating a chart, you decide a bar chart would communicate the data better than the pie chart you made. You should use:", options: ["Delete the chart and start a new one", "Chart Design > Change Chart Type", "Insert > Recommended Charts only", "Format > Reset to Match Style"], correct: 1, explain: "Change Chart Type lets you switch chart types while keeping the same underlying data." },
  { id: "ch9", domain: "charts", q: "Sparklines are:", options: ["Full-size charts embedded in a worksheet", "Tiny charts that fit inside a single cell", "A chart color theme", "3D chart effects"], correct: 1, explain: "Sparklines (Insert tab) are miniature in-cell charts that show trends alongside data." },
  { id: "ch10", domain: "charts", q: "To add or edit a chart's title, you can use:", options: ["The Chart Elements (+) button next to the chart, or Chart Design > Add Chart Element", "Page Layout > Titles", "Formulas > Define Name", "View > Freeze Panes"], correct: 0, explain: "Both the + Chart Elements shortcut and the ribbon's Add Chart Element menu expose the Chart Title option." },
];

/* ---------------- Sandbox tasks (interactive spreadsheet) ---------------- */
const SANDBOX_TASKS = [
  {
    id: "s1",
    domain: "cells",
    title: "SUM a range",
    instructions: "In B6, calculate the total of B2:B5 using the SUM function.",
    initial: { A1: "Item", B1: "Amount", A2: "Pens", B2: "120", A3: "Notebooks", B3: "85", A4: "Staplers", B4: "45", A5: "Folders", B5: "60", A6: "Total" },
    checks: [{ cell: "B6", label: "B6 equals the sum of B2:B5 (310)", expect: 310 }],
  },
  {
    id: "s2",
    domain: "cells",
    title: "AVERAGE a range",
    instructions: "In B7, calculate the average test score in B2:B6 using the AVERAGE function.",
    initial: { A1: "Student", B1: "Score", A2: "Sam", B2: "78", A3: "Priya", B3: "85", A4: "Tom", B4: "92", A5: "Ana", B5: "67", A6: "Lee", B6: "88", A7: "Average" },
    checks: [{ cell: "B7", label: "B7 equals the average of B2:B6 (82)", expect: 82 }],
  },
  {
    id: "s3",
    domain: "formulas",
    title: "COUNTIF with a condition",
    instructions: "In B11, count how many products in B2:B9 sold more than 40 units, using COUNTIF.",
    initial: { A1: "Product", B1: "Units Sold", A2: "Mugs", B2: "45", A3: "Pens", B3: "12", A4: "Bags", B4: "78", A5: "Hats", B5: "33", A6: "Socks", B6: "90", A7: "Caps", B7: "15", A8: "Belts", B8: "67", A9: "Ties", B9: "28", A11: "Sold > 40" },
    checks: [{ cell: "B11", label: "B11 equals 4 (products selling more than 40 units)", expect: 4 }],
  },
  {
    id: "s4",
    domain: "formulas",
    title: "SUMIF by category",
    instructions: "In B9, use SUMIF to total the Sales (column B) for only the \"East\" region rows in column A.",
    initial: { A1: "Region", B1: "Sales", A2: "East", B2: "100", A3: "West", B3: "200", A4: "East", B4: "150", A5: "North", B5: "90", A6: "East", B6: "60", A7: "West", B7: "40", A9: "East Total" },
    checks: [{ cell: "B9", label: "B9 equals the sum of East region sales (310)", expect: 310 }],
  },
  {
    id: "s5",
    domain: "formulas",
    title: "COUNTIFS with two conditions",
    instructions: "In B9, use COUNTIFS to count rows where Dept (column A) is \"Sales\" AND Score (column B) is 80 or higher.",
    initial: { A1: "Dept", B1: "Score", A2: "Sales", B2: "85", A3: "IT", B3: "92", A4: "Sales", B4: "45", A5: "HR", B5: "78", A6: "Sales", B6: "91", A7: "IT", B7: "55", A9: "Sales ≥80 count" },
    checks: [{ cell: "B9", label: "B9 equals 2 (Sales entries scoring 80+)", expect: 2 }],
  },
  {
    id: "s6",
    domain: "cells",
    title: "MAX and MIN",
    instructions: "In D2, find the highest temperature in B2:B6 using MAX. In D3, find the lowest using MIN.",
    initial: { A1: "Day", B1: "Temp", A2: "Mon", B2: "68", A3: "Tue", B3: "72", A4: "Wed", B4: "65", A5: "Thu", B5: "80", A6: "Fri", B6: "74", C2: "Highest", C3: "Lowest" },
    checks: [
      { cell: "D2", label: "D2 equals the highest temperature (80)", expect: 80 },
      { cell: "D3", label: "D3 equals the lowest temperature (65)", expect: 65 },
    ],
  },
  {
    id: "s7",
    domain: "formulas",
    title: "Nested IF for letter grades",
    instructions: "In C2, C3, and C4, use a nested IF to assign a Grade: \"A\" if Score ≥ 90, \"B\" if Score ≥ 80, otherwise \"C\".",
    initial: { A1: "Student", B1: "Score", C1: "Grade", A2: "Alice", B2: "95", A3: "Bob", B3: "82", A4: "Carla", B4: "67" },
    checks: [
      { cell: "C2", label: "C2 equals \"A\" (score 95)", expect: "A" },
      { cell: "C3", label: "C3 equals \"B\" (score 82)", expect: "B" },
      { cell: "C4", label: "C4 equals \"C\" (score 67)", expect: "C" },
    ],
  },
  {
    id: "s8",
    domain: "formulas",
    title: "VLOOKUP a price table",
    instructions: "In B2, use VLOOKUP to find the price for the code in A2, looking it up in the table E1:F4 (column 2, exact match).",
    initial: { A1: "Lookup Code", B1: "Price", A2: "B200", E1: "Code", F1: "Price", E2: "A100", F2: "25", E3: "B200", F3: "40", E4: "C300", F4: "15" },
    checks: [{ cell: "B2", label: "B2 equals 40 (price for code B200)", expect: 40 }],
  },
  {
    id: "s9",
    domain: "formulas",
    title: "Absolute reference in a formula",
    instructions: "In C2, C3, and C4, calculate price including tax by multiplying each Price (column B) by (1 + Tax Rate in F1). Use an absolute reference to F1 so the same formula works in every row.",
    initial: { A1: "Item", B1: "Price", C1: "Price incl. Tax", A2: "Notebook", B2: "10", A3: "Pen Set", B3: "25", A4: "Backpack", B4: "50", E1: "Tax Rate", F1: "0.08" },
    checks: [
      { cell: "C2", label: "C2 equals 10.8", expect: 10.8, tolerance: 0.02 },
      { cell: "C3", label: "C3 equals 27", expect: 27, tolerance: 0.02 },
      { cell: "C4", label: "C4 equals 54", expect: 54, tolerance: 0.02 },
    ],
  },
  {
    id: "s10",
    domain: "formulas",
    title: "Combine text with &",
    instructions: "In C2, combine the First and Last name into one string separated by a space, using the & operator (or CONCATENATE).",
    initial: { A1: "First", B1: "Last", C1: "Full Name", A2: "Jane", B2: "Doe" },
    checks: [{ cell: "C2", label: "C2 equals \"Jane Doe\"", expect: "Jane Doe" }],
  },
  {
    id: "s11",
    domain: "formulas",
    title: "Extract text with LEFT and RIGHT",
    instructions: "In B2, use LEFT to extract the first 2 characters of the Product Code in A2. In C2, use RIGHT to extract the last 1 character.",
    initial: { A1: "Product Code", B1: "Prefix", C1: "Suffix", A2: "EX-2019-A" },
    checks: [
      { cell: "B2", label: "B2 equals \"EX\"", expect: "EX" },
      { cell: "C2", label: "C2 equals \"A\"", expect: "A" },
    ],
  },
  {
    id: "s12",
    domain: "formulas",
    title: "Round a number",
    instructions: "In B2, round the value in A2 to 2 decimal places using ROUND.",
    initial: { A1: "Value", B1: "Rounded", A2: "123.4567" },
    checks: [{ cell: "B2", label: "B2 equals 123.46", expect: 123.46, tolerance: 0.001 }],
  },
];

/* ---------------- Cheat sheet content ---------------- */
const CHEAT_SHEET = [
  {
    domain: "worksheets",
    items: [
      ["Freeze panes", "View > Freeze Panes"],
      ["Go To dialog", "Ctrl+G or F5"],
      ["Switch worksheet tabs", "Ctrl+Page Up / Ctrl+Page Down"],
      ["Page Layout view", "View > Page Layout"],
      ["Set / clear print area", "Page Layout > Print Area"],
      ["Repeat header rows on print", "Page Layout > Print Titles"],
      ["Insert header/footer", "Insert > Header & Footer"],
      ["Check for hidden data before sharing", "File > Info > Check for Issues > Inspect Document"],
      ["Check accessibility issues", "File > Info > Check for Issues > Check Accessibility"],
      ["Save with macros enabled", "Save As > .xlsm (Excel Macro-Enabled Workbook)"],
      ["Protect a sheet or workbook", "Review > Protect Sheet / Protect Workbook"],
    ],
  },
  {
    domain: "cells",
    items: [
      ["Paste values only", "Paste Special > Values (Ctrl+Alt+V)"],
      ["Copy formatting only", "Home > Format Painter"],
      ["Extend a series / copy down", "Drag the fill handle, or Ctrl+D to fill down"],
      ["Merge & Center", "Home > Alignment > Merge & Center"],
      ["Wrap text in a cell", "Home > Alignment > Wrap Text"],
      ["Insert cells/rows/columns", "Ctrl+Shift+'+' "],
      ["Delete cells/rows/columns", "Ctrl+'-' "],
      ["Highlight cells by value", "Home > Conditional Formatting > Highlight Cells Rules"],
      ["Data bars / color scales / icon sets", "Home > Conditional Formatting"],
      ["Transpose pasted data", "Paste Special > Transpose"],
      ["Clear formatting only", "Home > Editing > Clear > Clear Formats"],
    ],
  },
  {
    domain: "tables",
    items: [
      ["Create a table from a range", "Ctrl+T or Ctrl+L"],
      ["Toggle Total Row", "Table Design > Table Style Options > Total Row"],
      ["Toggle banded / striped rows", "Table Design > Table Style Options > Banded Rows"],
      ["Rename a table", "Table Design > Properties > Table Name"],
      ["Remove duplicate rows", "Table Design > Tools > Remove Duplicates"],
      ["Convert table back to a range", "Table Design > Tools > Convert to Range"],
      ["Sort by multiple columns", "Data > Sort > Add Level"],
      ["Filter for top/bottom values", "Filter dropdown > Number Filters > Top 10"],
      ["Structured reference syntax", "TableName[ColumnName]"],
    ],
  },
  {
    domain: "formulas",
    items: [
      ["Cycle reference type while editing", "Select the reference, press F4"],
      ["Absolute reference", "$A$1 (locked row and column)"],
      ["Mixed reference", "A$1 or $A1 (locks only row or only column)"],
      ["Count cells meeting a condition", "=COUNTIF(range, criteria)"],
      ["Count with multiple conditions", "=COUNTIFS(range1, crit1, range2, crit2, ...)"],
      ["Sum cells meeting a condition", "=SUMIF(range, criteria, sum_range)"],
      ["Conditional value", "=IF(condition, value_if_true, value_if_false)"],
      ["Lookup by first column", "=VLOOKUP(value, table, col_index, FALSE)"],
      ["Join text with a delimiter", "=TEXTJOIN(delimiter, ignore_empty, text1, ...)"],
      ["Join text simply", "=A1&\" \"&B1  or  =CONCATENATE(A1,\" \",B1)"],
      ["Extract characters", "=LEFT(text,n)  =RIGHT(text,n)  =MID(text,start,n)"],
      ["Round a number", "=ROUND(number, num_digits)"],
      ["Named range in a formula", "=SUM(Sales)  instead of  =SUM(B2:B20)"],
    ],
  },
  {
    domain: "charts",
    items: [
      ["Suggested chart for selected data", "Insert > Recommended Charts"],
      ["Swap what's on each axis", "Chart Design > Switch Row/Column"],
      ["Change chart type", "Chart Design > Change Chart Type"],
      ["Add/edit chart title, legend, axis titles", "Chart Elements (+) button, or Chart Design > Add Chart Element"],
      ["Show/hide specific series or categories", "Chart Filters (funnel icon)"],
      ["Move chart to its own sheet", "Chart Design > Move Chart"],
      ["Add alt text for accessibility", "Right-click chart > Edit Alt Text"],
      ["Insert a tiny in-cell chart", "Insert > Sparklines"],
      ["Best chart for a trend over time", "Line chart"],
      ["Best chart for parts of a whole", "Pie chart"],
    ],
  },
];

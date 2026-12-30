# Python Excel Workflow Reference

> **Purpose:** Build, edit, and check `.xlsx` workbooks from Python so that they still calculate after delivery.
> **Use when:** The deliverable is a workbook, or a workbook is the source to clean or analyze.
> **Applies to:** Python 3 with `openpyxl` and `pandas`, plus LibreOffice for the formula check.
> **Does not cover:** Visual design of trackers and dashboards. See the `format-spreadsheet` skill.

---

## 1. Pick the library by what must survive

| Situation                                      | Library                | Reason                                                                   |
| :--------------------------------------------- | :--------------------- | :----------------------------------------------------------------------- |
| Join, filter, or clean rows                    | `pandas`               | Works on whole columns                                                   |
| Hand over a plain table                        | `pandas`               | `to_excel` is enough, and there are no formulas to keep                  |
| Formulas, styles, or several linked sheets     | `openpyxl`             | Writes formulas and cell styles                                          |
| Change a workbook that somebody else made      | `openpyxl`             | `to_excel` on the same path replaces the whole file                      |
| Clean first, then deliver a model              | Both, in that order    | Write the clean rows to a data sheet, then add formulas that refer to it |

Before editing an existing workbook, save the result under a new name. `openpyxl` does not keep everything it reads. Shapes are lost, for example. Compare the result with the original, and tell the user about anything missing. For an `.xlsm` file, load with `keep_vba=True`.

## 2. Load data without damaging it

- Read identifiers, postcodes, and phone numbers as text with `dtype`. Otherwise `00417` becomes `417`.
- Name date columns in `parse_dates`, then check the smallest and largest date. Swapped days and months show up there.
- Count rows before and after each cleaning step, and explain every row that disappears.
- Decide what an empty cell means before filling it. Zero and unknown are different answers.

```python
import pandas as pd

orders = pd.read_excel(
    "orders.xlsx",
    dtype={"customer_id": str},
    parse_dates=["ordered_on"],
)
print(len(orders), orders["ordered_on"].min(), orders["ordered_on"].max())
```

## 3. Keep the calculation in the workbook

A reader who changes an input expects the results to move. A number computed in Python stays still, and nobody can see where it came from. Python places the inputs and the formulas. Excel does the arithmetic.

This example builds a small loan model. The rate and the term are inputs, and everything else follows from them.

```python
from openpyxl import Workbook

book = Workbook()
inputs = book.active
inputs.title = "Inputs"
inputs.append(["Loan amount", 250000])
inputs.append(["Yearly rate", 0.06])
inputs.append(["Months", 36])

plan = book.create_sheet("Plan")
plan["A1"] = "Monthly payment"
plan["B1"] = "=-PMT(Inputs!B2/12, Inputs!B3, Inputs!B1)"
plan["A2"] = "Total interest"
plan["B2"] = "=B1*Inputs!B3-Inputs!B1"

inputs["B2"].number_format = "0.0%"
for cell in (inputs["B1"], plan["B1"], plan["B2"]):
    cell.number_format = "$#,##0;($#,##0);-"
book.save("loan.xlsx")
```

- Give each assumption one cell with a label. Formulas point to that cell, so no rate or tax figure is typed inside a formula.
- Write the source beside any figure typed by hand: document, date, and page or link.
- Use the same formula across a whole row or column of periods. A single different cell is hard to notice.
- Handle an empty divisor openly, as in `=IF(B4=0, 0, B3/B4)`. A blanket `IFERROR` also hides real mistakes.

## 4. Get the addresses right

- `openpyxl` counts rows and columns from 1. A table written by `to_excel` has its header in row 1, so the first record, at position 0, is in row 2.
- Build addresses with `openpyxl.utils.get_column_letter` instead of counting letters by eye.
- Put quotes around sheet names that contain spaces: `='Cash Flow'!C8`.
- `insert_rows` and `delete_cols` move cells but do not rewrite the formulas that point to them. Write the final layout in one pass, or write the affected formulas again.
- Write one formula of each kind, check it, and only then fill the rest.

## 5. Show the numbers clearly

The conventions of an existing workbook always win over this table.

| Item                       | Default                                                           |
| :------------------------- | :---------------------------------------------------------------- |
| Font                       | One plain family for the whole workbook                           |
| Money                      | `$#,##0;($#,##0);-`, with the unit in the header                  |
| Percentages                | One decimal place                                                 |
| Valuation multiples        | `0.0"x"`                                                          |
| Years used as labels       | Text, so that no thousands separator appears                      |
| Typed inputs in a model    | Blue text, the usual finance convention                           |
| Formulas in a model        | Black text, or green when the value comes from another sheet      |

## Recalculating formulas

`openpyxl` stores a formula but never its result. Excel calculates it when the user opens the file. To check the results before delivery, let LibreOffice write a recalculated copy:

```bash
soffice --headless --convert-to xlsx --outdir recalculated output.xlsx
```

Then list every formula cell in the copy that holds an error or has no value:

```python
from openpyxl import load_workbook

formulas = load_workbook("output.xlsx")
values = load_workbook("recalculated/output.xlsx", data_only=True)

for sheet in formulas:
    for row in sheet.iter_rows():
        for cell in row:
            if cell.data_type != "f":
                continue
            result = values[sheet.title][cell.coordinate]
            if result.data_type == "e" or result.value is None:
                print(sheet.title, cell.coordinate, cell.value, result.value)
```

- No output means that every formula has a value and no error.
- Never save a workbook that was loaded with `data_only=True`. Its formulas are already gone.
- Deliver the original `output.xlsx`. LibreOffice can change formatting in the copy.
- On Windows and macOS, `soffice` may not be on the path. Use its full path in the LibreOffice folder.
- When LibreOffice is not installed, say that the formulas were not checked. Do not claim zero errors.

| Error     | Look for                                                    |
| :-------- | :---------------------------------------------------------- |
| `#REF!`   | A deleted row, column, or sheet                             |
| `#DIV/0!` | A divisor that is zero or blank in some period              |
| `#VALUE!` | Text where a number is needed, often a number read as text  |
| `#NAME?`  | A misspelled function or a missing quote                    |
| `#N/A`    | A lookup key that is not in the table                       |

An error-free sheet can still be wrong. Work out two or three results by hand, including a period with a zero, and compare them.

## 6. Gate

- [ ] Row counts are explained from source to result.
- [ ] Every total, rate, and ratio is a formula.
- [ ] Every assumption has one labelled cell and a source.
- [ ] An edited workbook keeps its own style, and lost features were reported.
- [ ] The recalculated copy printed no cells, or the missing check was reported.
- [ ] Two or three results match a calculation done by hand.

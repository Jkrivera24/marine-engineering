#!/usr/bin/env python3
"""Rebuild the generator-engine OMD photo sheet into a Graviner Mk6 layout.

The source workbook is a single merged grid: action text is split one
sentence-fragment per row, and nine photos sit on overlapping anchors.
This script keeps those photos and the written note, and files them as
a job aid, a case log, an address/isolate register, and an evidence sheet.
"""

from copy import copy
from pathlib import Path

from openpyxl import Workbook
from openpyxl.cell.cell import MergedCell
from openpyxl.drawing.image import Image as XLImage
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.page import PageMargins
from PIL import Image as PILImage

ROOT = Path(__file__).resolve().parent
IMG = ROOT / "images"
OUT = ROOT / "Generator_Engine_OMD_Troubleshooting.xlsx"

NAVY = "1F4E79"
BLUE = "2E75B6"
INK = "1A1A1A"
MUTED = "5B6770"
LINE = "D0D7DE"
ZEBRA = "F4F7FA"
YELLOW = "FFF4CC"
AMBER = "FDE8CD"
GREEN = "E5F2E5"
RED = "F8D7D7"
WHITE = "FFFFFF"

thin = Border(
    left=Side(style="thin", color=LINE),
    right=Side(style="thin", color=LINE),
    top=Side(style="thin", color=LINE),
    bottom=Side(style="thin", color=LINE),
)
thick_bottom = Border(
    left=Side(style="thin", color=LINE),
    right=Side(style="thin", color=LINE),
    top=Side(style="thin", color=LINE),
    bottom=Side(style="medium", color=NAVY),
)

fill_navy = PatternFill("solid", fgColor=NAVY)
fill_blue = PatternFill("solid", fgColor=BLUE)
fill_zebra = PatternFill("solid", fgColor=ZEBRA)
fill_yellow = PatternFill("solid", fgColor=YELLOW)
fill_amber = PatternFill("solid", fgColor=AMBER)
fill_green = PatternFill("solid", fgColor=GREEN)
fill_red = PatternFill("solid", fgColor=RED)
fill_white = PatternFill("solid", fgColor=WHITE)
fill_section = PatternFill("solid", fgColor="E6EEF5")

font_title = Font(name="Calibri", size=18, bold=True, color=NAVY)
font_sub = Font(name="Calibri", size=11, color=MUTED)
font_section = Font(name="Calibri", size=12, bold=True, color=NAVY)
font_header = Font(name="Calibri", size=11, bold=True, color=WHITE)
font_label = Font(name="Calibri", size=11, bold=True, color=NAVY)
font_body = Font(name="Calibri", size=11, color=INK)
font_small = Font(name="Calibri", size=10, italic=True, color=MUTED)
font_white = Font(name="Calibri", size=11, bold=True, color=WHITE)

center = Alignment(wrap_text=True, vertical="center", horizontal="center")
left = Alignment(wrap_text=True, vertical="center", horizontal="left")
top = Alignment(wrap_text=True, vertical="top", horizontal="left")

# Excel column width -> pixels, then points. 15 pt row == 20 px at 96 dpi.
def col_px(width):
    return int(((256 * width + int(128 / 7)) / 256) * 7)


def rows_for_px(px):
    return max(1, int((px + 19) / 20))


def set_widths(ws, widths):
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w


def paint(cell, value, font=font_body, fill=None, align=left, border=thin):
    if isinstance(cell, MergedCell):
        return cell
    cell.value = value
    cell.font = font
    cell.alignment = align
    if fill is not None:
        cell.fill = fill
    if border is not None:
        cell.border = border
    return cell


def finish_merges(ws):
    """Copy the top-left style across each merge so the bar and the border reach the last column."""
    ranges = list(ws.merged_cells.ranges)
    for mr in ranges:
        ws.unmerge_cells(str(mr))
        src = ws.cell(mr.min_row, mr.min_col)
        for row in ws.iter_rows(min_row=mr.min_row, max_row=mr.max_row, min_col=mr.min_col, max_col=mr.max_col):
            for cell in row:
                if cell.coordinate == src.coordinate:
                    continue
                cell.fill = copy(src.fill)
                cell.border = copy(src.border)
                cell.font = copy(src.font)
                cell.alignment = copy(src.alignment)
        ws.merge_cells(str(mr))


def merge(ws, row, c1, c2):
    if c2 > c1:
        ws.merge_cells(start_row=row, start_column=c1, end_row=row, end_column=c2)


def section(ws, row, text, cols):
    merge(ws, row, 1, cols)
    for c in range(1, cols + 1):
        paint(ws.cell(row, c), text if c == 1 else None, font=font_section, fill=fill_section, align=left)
    ws.row_dimensions[row].height = 22
    return row + 1


def header_row(ws, row, headers, fill=fill_navy):
    for c, text in enumerate(headers, 1):
        paint(ws.cell(row, c), text, font=font_header, fill=fill, align=center)
    ws.row_dimensions[row].height = 30
    return row + 1


def text_lines(value, col_width):
    if value is None:
        return 1
    cpl = max(8, int(col_width * 1.05))
    lines = 0
    for part in str(value).split("\n"):
        lines += max(1, (len(part) + cpl - 1) // cpl)
    return max(1, lines)


def write_rows(ws, row, rows, fills=None, heights=None, widths=None):
    for i, values in enumerate(rows):
        fill = None
        if fills and i < len(fills) and fills[i] is not None:
            fill = fills[i]
        elif i % 2 == 1:
            fill = fill_zebra
        for c, value in enumerate(values, 1):
            short = isinstance(value, (int, float)) or (isinstance(value, str) and len(str(value)) <= 6)
            paint(
                ws.cell(row, c),
                value,
                font=font_label if c == 1 else font_body,
                fill=fill,
                align=center if short else left,
            )
        needed = 22
        if widths:
            needed = 8 + 15 * max(text_lines(v, w) for v, w in zip(values, widths))
        if heights and i < len(heights):
            needed = max(needed, heights[i])
        ws.row_dimensions[row].height = min(150, needed)
        row += 1
    return row


def setup_page(ws, orientation, fit_height=0, title="Generator engine OMD"):
    ws.page_setup.orientation = orientation
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = fit_height
    ws.page_setup.horizontalCentered = True
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_margins = PageMargins(left=0.5, right=0.5, top=0.6, bottom=0.5, header=0.25, footer=0.25)
    ws.oddHeader.left.text = title
    ws.oddHeader.left.font = "Calibri"
    ws.oddHeader.left.size = 9
    ws.oddFooter.left.text = "Graviner Mk6  ·  facts are the written note and the nine photos"
    ws.oddFooter.right.text = "Page &P of &N"
    ws.oddFooter.left.font = "Calibri"
    ws.oddFooter.left.size = 9
    ws.sheet_view.zoomScale = 110
    ws.sheet_view.topLeftCell = "A1"
    ws.sheet_view.view = "normal"
    if ws.sheet_view.selection:
        ws.sheet_view.selection[0].activeCell = "A1"
        ws.sheet_view.selection[0].sqref = "A1"
    ws.print_options.horizontalCentered = True
    ws.page_setup.pageOrder = "downThenOver"
    ws.sheet_format.defaultRowHeight = 15


def blank(ws, row, height=10):
    ws.row_dimensions[row].height = height
    return row + 1


def build_job_aid(wb):
    ws = wb.active
    ws.title = "Job aid"
    cols = 5
    set_widths(ws, [22, 28, 42, 38, 44])
    setup_page(ws, "landscape", fit_height=2)
    ws.sheet_view.showGridLines = False
    ws.sheet_properties.tabColor = NAVY
    ws.oddHeader.center.text = "Job aid"
    ws.print_title_rows = "1:2"
    ws.page_setup.fitToHeight = 2

    merge(ws, 1, 1, cols)
    paint(ws.cell(1, 1), "GENERATOR ENGINE OMD  ·  GRAVINER Mk6", font=font_title, fill=None, align=left, border=None)
    for c in range(2, cols + 1):
        paint(ws.cell(1, c), None, border=None)
    ws.row_dimensions[1].height = 26

    merge(ws, 2, 1, cols)
    paint(
        ws.cell(2, 1),
        "Fault path for LED fault, comms fault, and detector fault. An oil-mist, slowdown, or shutdown display follows the mist standing order.",
        font=font_sub, border=None, align=left,
    )
    for c in range(2, cols + 1):
        paint(ws.cell(2, c), None, border=None)
    ws.row_dimensions[2].height = 32

    row = 3
    row = blank(ws, row, 8)

    # Identity — yellow cells are the blanks the note never filled.
    labels = [
        (4, "Vessel", None, "Note written", None),
        (5, "System", "Graviner Mk6 oil mist detector", "Panel mark", "Graviner, with a Kidde mark on the keypad photo"),
        (6, "Engines in the note", "1, 2, and 4", "Prepared by", None),
    ]
    for r, a, b, c, d in labels:
        paint(ws.cell(r, 1), a, font=font_label, fill=fill_section, align=left)
        paint(ws.cell(r, 2), b, font=font_body, fill=fill_yellow if b is None else fill_white, align=left)
        paint(ws.cell(r, 3), c, font=font_label, fill=fill_section, align=left)
        merge(ws, r, 4, 5)
        paint(ws.cell(r, 4), d, font=font_body, fill=fill_yellow if d is None else fill_white, align=left)
        paint(ws.cell(r, 5), None, fill=fill_yellow if d is None else fill_white)
        ws.row_dimensions[r].height = 22
    row = 7
    row = blank(ws, row)

    row = section(ws, row, "WHAT HELD ON THIS JOB", cols)
    row = header_row(ws, row, ["Order", "What was done", "What the panel did next", "What stayed clear", "Where it sits"])
    # header_row sets freeze; keep the title visible instead
    ws.freeze_panes = "A8"
    held = [
        ["1", "Reconditioned head fitted on engine 4 detector 4 while the display read LED fault.",
         "After reset the display read COMMS FAULT, same engine and detector.",
         "The fault stayed active. The text changed.", "Evidence 1–3"],
        ["2", "All engine 4 detector cables, then all engine 2 detector cables.",
         "The display moved to engine 2 detector 4, comms fault. Engine 2 then cleared and engine 4 returned.",
         "Engine 2 stayed clear after its cables. Engine 4 returned.", "Evidence 4"],
        ["3", "Address wheels on the heads that were wrong were set to the map.",
         "The panel showed all normal, then engine 4 detectors 1 and 4 returned as detector fault.",
         "The all-normal reset lasted until the next observation day.", "Evidence 5–6"],
        ["4", "Clean air offset on engine 4 detectors 1 and 4.",
         "The note says no further alarm through the day it was written.",
         "The note says the alarm stayed clear after this.", "Evidence 7–9"],
    ]
    fills = [fill_white, fill_amber, fill_white, fill_green]
    heights = [48, 52, 52, 40]
    row = write_rows(ws, row, held, fills=fills, heights=heights, widths=[22, 28, 42, 38, 44])
    row = blank(ws, row)

    row = section(ws, row, "NEXT TIME, IN THIS ORDER", cols)
    row = header_row(ws, row, ["Step", "Display", "Do this", "Finished when", "This job"])
    ws.freeze_panes = "A8"
    steps = [
        ["1", "Any new fault",
         "Photograph the LCD and write engine, detector, alarm text, time, and date. ACCEPT silences the buzzer. RESET is the other key. Write the text again when it changes.",
         "The log has the text from before the reset and the text after it.",
         "LED fault on engine 4 detector 4 became COMMS FAULT on the same detector."],
        ["2", "LED fault or detector fault",
         "Read both address wheels on that head and write them in the register beside the map value, before the head comes off.",
         "The register shows the wheels that were on the head, and the value on the map.",
         "The wheels were photographed later. The digits were never typed."],
        ["3", "A head is fitted, including a reconditioned head",
         "On a cold engine, before the next start, open Clean Air Offsets and run Clear Air Offsets — Zero Detector. Enter the engine and the detector. Wait until Saving Configuration Data leaves the display, then do the next head.",
         "The register has the offset date, engine, and detector for every head that was fitted.",
         "The offset was done after the alarm returned, on engine 4 detectors 1 and 4."],
        ["4", "Comms fault, or the fault appears on another engine",
         "Read every head's address wheels on that panel. Change the cable on the detector that is wrong or damaged, and write which cable. Read the isolate sticker before the cable comes off. The sticker marks engine 2 detector 4 isolate, which is the detector the fault moved to.",
         "Every address matches the map, and one reset leaves the comms fault clear.",
         "All engine 4 cables were changed. The display then showed engine 2 detector 4 at 22:12. Then all engine 2 cables were changed."],
        ["5", "Panel shows all normal",
         "Leave it in service through the next day and write the result on the log.",
         "One clear day, with the register and the offset filled in for every head that was fitted.",
         "All normal after the address correction. The next observation day was detector fault on engine 4 detectors 1 and 4."],
    ]
    step_fills = [fill_white, fill_white, fill_green, fill_amber, fill_white]
    row = write_rows(ws, row, steps, fills=step_fills, heights=[56, 48, 64, 72, 48], widths=[22, 28, 42, 38, 44])
    row = blank(ws, row)

    row = section(ws, row, "MANUAL PAGE PHOTOGRAPHED WITH THIS JOB", cols)
    manual = [
        "Set the detectors to zero before engine start, on a cold engine.",
        "Do this at commissioning, and when a replacement unit is fitted.",
        "When a detector is set to zero, the display shows Saving Configuration Data for a few seconds. Wait until that message clears before the next detector.",
        "Menu on the photographed page: Clean Air Offsets → 1. Clear Air Offsets — Zero Detector → enter engine number and detector number.",
        "The written note calls this the clean air offset. It is the same menu.",
    ]
    for i, line in enumerate(manual):
        merge(ws, row, 1, cols)
        paint(ws.cell(row, 1), line, font=font_body, fill=fill_green if i < 3 else fill_white, align=left)
        for c in range(2, cols + 1):
            paint(ws.cell(row, c), None, fill=fill_green if i < 3 else fill_white)
        ws.row_dimensions[row].height = 20
        row += 1
    row = blank(ws, row)

    row = section(ws, row, "CONCLUSION AS WRITTEN, WITH THE ORDER BESIDE IT", cols)
    row = header_row(ws, row, ["Engine", "Conclusion in the note", "What the order of events supports", "Still open", "Sheet"])
    ws.freeze_panes = "A8"
    conclusions = [
        ["2",
         "Rectified by changing all wires.",
         "Engine 2 cleared after its detector cables were changed and did not return in the note. The address correction was done after that, before the observation day. The sticker marks engine 2 detector 4 isolate.",
         "The return text on engine 4, after engine 2 cleared, was not written down.",
         "Case log"],
        ["4",
         "Rectified by changing all wires, changing the detector head, and the clean air offset.",
         "The head left a comms fault. The cables did not hold. Addresses brought all normal, then detectors 1 and 4 faulted again. The note says it stayed clear after the offset on those two detectors.",
         "The note does not say the detector 1 head was replaced. It does say detector 1 was offset with detector 4.",
         "Case log"],
        ["All",
         "A series of alarms with different causes. Check that every OMD address is set correctly.",
         "The address check is part of the close-out, in the register, with both wheels written down.",
         "The photographed wheels are not readable enough to be the record.",
         "Register"],
    ]
    row = write_rows(ws, row, conclusions, fills=[fill_amber, fill_green, fill_yellow], heights=[60, 68, 40], widths=[22, 28, 42, 38, 44])
    row = blank(ws, row)

    row = section(ws, row, "CHECK THESE READS AGAINST THE PHOTOS", cols)
    row = header_row(ws, row, ["Item", "Read used in this workbook", "Confirm", "If the digit differs", "Photo"])
    ws.freeze_panes = "A8"
    checks = [
        ["Comms fault, first panel", "Engine 4, detector 4, 01:55, date 12/11/2026", "LCD line 2 and the date line", "Correct the case log and leave the photo as it is.", "3"],
        ["Comms fault, keypad panel", "Engine 2, detector 4, 22:12, date 12/11/2026", "LCD line 2 and the date line", "Correct the case log. The note calls this the next day; both photos show 12/11/2026.", "4"],
        ["LED fault panel", "Engine 4 detector 4, from the written note. The time on this copy was not used.", "Engine, detector, time, date", "Type whatever the LCD shows into the case log.", "1"],
        ["Isolate sticker", "GE 1 and 4 isolate No. 2. GE 2 isolate No. 4. Last line: terminal end 1 & 4. One short line above that is unreadable.", "The sticker and the isolate lamps", "Correct the register. The sticker is the only place those isolates were written.", "1 and 4"],
        ["Address wheels", "Digits were not copied. Two wheels are in the photos.", "Both wheels on each head that was opened", "Type them in the register.", "5 and 6"],
        ["Offset menu", "Numbers on the LCD were not copied. The note says engine 4 detectors 1 and 4.", "Engine and detector on that display", "Type them in the register next to the note.", "7"],
    ]
    row = write_rows(ws, row, checks, heights=[36, 44, 36, 48, 32, 36], widths=[22, 28, 42, 38, 44])
    row = blank(ws, row)

    row = section(ws, row, "WHERE EACH PART OF THE OLD SHEET WENT", cols)
    moved = [
        ["Case log", "One row per event. The old sheet split each sentence across merged rows, so a step could not be read as one cell."],
        ["Register", "The isolate sticker, the address wheels, and the offset. Those lived on the photos and in the last line of the conclusion."],
        ["Evidence", "Each photo has its own block and a caption. On the old sheet the pictures overlapped each other and the text, and the LCD was cropped."],
        ["This sheet", "The order to follow on the next fault, and the conclusion with the sequence beside it."],
    ]
    for name, text in moved:
        paint(ws.cell(row, 1), name, font=font_label, fill=fill_section, align=left)
        merge(ws, row, 2, cols)
        paint(ws.cell(row, 2), text, font=font_body, fill=fill_white, align=left)
        for c in range(3, cols + 1):
            paint(ws.cell(row, c), None, fill=fill_white)
        ws.row_dimensions[row].height = 32
        row += 1

    ws.auto_filter.ref = None
    ws.freeze_panes = "A4"
    ws.print_area = f"A1:E{row - 1}"
    finish_merges(ws)
    ws.page_setup.fitToHeight = 2
    ws.oddHeader.right.text = "Job aid"
    return ws


def build_case_log(wb):
    ws = wb.create_sheet("Case log")
    headers = ["#", "Panel date", "Time", "Engine", "Det.", "Alarm text", "Action", "Result", "Photo"]
    set_widths(ws, [5, 16, 14, 12, 10, 18, 46, 50, 12])
    setup_page(ws, "landscape", fit_height=1)
    ws.sheet_properties.tabColor = BLUE
    ws.oddHeader.center.text = "Case log"
    ws.sheet_view.showGridLines = False

    merge(ws, 1, 1, len(headers))
    paint(ws.cell(1, 1), "CASE LOG  ·  ONE ROW PER EVENT", font=font_title, border=None, align=left)
    for c in range(2, len(headers) + 1):
        paint(ws.cell(1, c), None, border=None)
    ws.row_dimensions[1].height = 26

    merge(ws, 2, 1, len(headers))
    paint(
        ws.cell(2, 1),
        "Panel date and time are the LCD reads listed on the job aid. The written note's sequence is the row order. Engine 3 is not in the note.",
        font=font_sub, border=None, align=left,
    )
    for c in range(2, len(headers) + 1):
        paint(ws.cell(2, c), None, border=None)
    ws.row_dimensions[2].height = 32

    header_row(ws, 3, headers)
    ws.freeze_panes = "A4"
    ws.auto_filter.ref = "A3:I13"
    ws.print_title_rows = "1:3"

    rows = [
        [1, "Check photo 1", "Check photo 1", "4", "4", "LED fault",
         "Alarm on the Graviner main panel.",
         "Head not yet changed. The note names engine 4 detector 4.", "1"],
        [2, "12/11/2026", "—", "4", "4", "LED fault",
         "Detector head replaced with a reconditioned Graviner Mk6 unit.",
         "The note records the result only after the reset, on the next row.", "2"],
        [3, "12/11/2026", "01:55", "4", "4", "Comms fault",
         "Panel reset.",
         "Alarm still present. The text changed from LED fault to comms fault. Check the time and date on photo 3.", "3"],
        [4, "Note: the next day", "—", "4", "1–4", "Comms fault",
         "All engine 4 detector cables replaced.",
         "The note says the alarm then showed on engine 2.", "—"],
        [5, "12/11/2026", "22:12", "2", "4", "Comms fault",
         "Displayed on the Graviner panel with the keypad and Kidde mark.",
         "This is the moved alarm. The sticker marks engine 2 detector 4 isolate. The note calls this the next day; the photo shows the same date as photo 3. Check photo 4.", "4"],
        [6, "Same stage as row 5", "—", "2", "1–4", "Comms fault",
         "All engine 2 detector cables replaced.",
         "Engine 2 cleared. The alarm returned on engine 4. The return text was not written down.", "—"],
        [7, "After the cable work", "—", "1–4", "All", "—",
         "Every detector address checked.",
         "Some addresses were wrong. Type the wheel digits from the heads. Photos 5 and 6 are the pictures.", "5, 6"],
        [8, "Same stage as row 7", "—", "1–4", "Wrong", "—",
         "Addresses set to the map, then the panel was reset.",
         "Main panel all normal.", "—"],
        [9, "After one day of observation", "—", "4", "1 and 4", "Detector fault",
         "No further parts changed at this point.",
         "The address correction had not held through the next day.", "—"],
        [10, "Same day as row 9", "—", "4", "1 and 4", "Detector fault",
         "Manual checked. Clean air offset performed on engine 4 detectors 1 and 4.",
         "The note says no further alarm up to the day it was written. Type the engine and detector shown on the offset menu (photo 7) into the register.", "7, 8, 9"],
    ]
    fills = [
        fill_white, fill_white, fill_amber,
        fill_white, fill_amber, fill_green,
        fill_white, fill_green, fill_red, fill_green,
    ]
    write_rows(
        ws, 4, rows, fills=fills,
        heights=[36, 40, 44, 36, 64, 44, 44, 32, 36, 52],
        widths=[5, 16, 14, 12, 10, 18, 46, 50, 12],
    )
    ws.auto_filter.ref = "A3:I13"
    ws.print_area = "A1:I13"
    ws.page_setup.fitToHeight = 1
    finish_merges(ws)
    return ws


def build_register(wb):
    ws = wb.create_sheet("Register")
    set_widths(ws, [14, 16, 16, 18, 18, 22, 28, 28])
    setup_page(ws, "landscape", fit_height=1)
    ws.sheet_properties.tabColor = "BF8F00"
    ws.oddHeader.center.text = "Register"
    ws.sheet_view.showGridLines = False

    merge(ws, 1, 1, 8)
    paint(ws.cell(1, 1), "ADDRESS, ISOLATE, AND OFFSET REGISTER", font=font_title, border=None, align=left)
    for c in range(2, 9):
        paint(ws.cell(1, c), None, border=None)
    ws.row_dimensions[1].height = 26

    merge(ws, 2, 1, 8)
    paint(
        ws.cell(2, 1),
        "Yellow cells are for the wheels, the map, and the offset. Isolates below are copied from the sticker in photos 1 and 4.",
        font=font_sub, border=None, align=left,
    )
    for c in range(2, 9):
        paint(ws.cell(2, c), None, border=None)
    ws.row_dimensions[2].height = 32

    row = section(ws, 4, "STICKER, AS FAR AS THE PHOTO CAN BE READ", 8)
    sticker = [
        ["GE 1 and GE 4", "Isolate No. 2 OMD", "Repeated on the second panel photo."],
        ["GE 2", "Isolate No. 4 OMD", "This is the detector that showed the moved comms fault."],
        ["Last line", "Terminal end 1 & 4", "The line does not say whether 1 and 4 are engines or detectors. One short line above it could not be read."],
    ]
    paint(ws.cell(row, 1), "Who", font=font_header, fill=fill_navy, align=center)
    merge(ws, row, 2, 4)
    paint(ws.cell(row, 2), "What the sticker says", font=font_header, fill=fill_navy, align=center)
    for c in (3, 4):
        paint(ws.cell(row, c), None, fill=fill_navy)
    merge(ws, row, 5, 8)
    paint(ws.cell(row, 5), "Why it is on this sheet", font=font_header, fill=fill_navy, align=center)
    for c in range(6, 9):
        paint(ws.cell(row, c), None, fill=fill_navy)
    ws.row_dimensions[row].height = 22
    row += 1
    for who, what, why in sticker:
        paint(ws.cell(row, 1), who, font=font_label, fill=fill_section, align=left)
        merge(ws, row, 2, 4)
        paint(ws.cell(row, 2), what, font=font_body, fill=fill_amber, align=left)
        paint(ws.cell(row, 3), None, fill=fill_amber)
        paint(ws.cell(row, 4), None, fill=fill_amber)
        merge(ws, row, 5, 8)
        paint(ws.cell(row, 5), why, font=font_body, fill=fill_white, align=left)
        for c in range(6, 9):
            paint(ws.cell(row, c), None, fill=fill_white)
        ws.row_dimensions[row].height = 28
        row += 1

    row = blank(ws, row)
    row = section(ws, row, "DETECTORS  ·  TYPE THE WHEELS AND THE OFFSET HERE", 8)
    headers = ["Engine", "Detector", "Wheel 1", "Wheel 2", "Map address", "Isolate", "Offset done (date)", "Offset by"]
    for c, text in enumerate(headers, 1):
        paint(ws.cell(row, c), text, font=font_header, fill=fill_navy, align=center)
    ws.row_dimensions[row].height = 30
    header_at = row
    row += 1
    isolates = {("1", "2"), ("4", "2"), ("2", "4")}
    for engine in ("1", "2", "3", "4"):
        for det in ("1", "2", "3", "4"):
            key = (engine, det)
            isolated = key in isolates
            paint(ws.cell(row, 1), int(engine), font=font_label, fill=fill_white, align=center)
            paint(ws.cell(row, 2), int(det), font=font_body, fill=fill_white, align=center)
            for c in (3, 4, 5):
                paint(ws.cell(row, c), None, fill=fill_yellow, align=center)
            if isolated:
                paint(ws.cell(row, 6), "Sticker: isolate", font=font_body, fill=fill_amber, align=left)
            else:
                paint(ws.cell(row, 6), None, fill=fill_yellow, align=left)
            if (engine, det) in {("4", "1"), ("4", "4")}:
                paint(ws.cell(row, 7), "Done, add date", font=font_body, fill=fill_green, align=center)
            else:
                paint(ws.cell(row, 7), None, fill=fill_yellow, align=center)
            paint(ws.cell(row, 8), None, fill=fill_yellow, align=left)
            ws.row_dimensions[row].height = 20
            row += 1
    last_data = row - 1
    ws.auto_filter.ref = f"A{header_at}:H{last_data}"
    ws.freeze_panes = f"A{header_at + 1}"

    row = blank(ws, row)
    note_row = row
    merge(ws, row, 1, 8)
    paint(
        ws.cell(row, 1),
        "Engine 4 detectors 1 and 4 are the offset the note says was done. Write the date in the offset column once it is taken from the panel, the log, or photo 7. Engine 3 has no isolate on the sticker and no line in the note.",
        font=font_small, fill=fill_section, align=left,
    )
    for c in range(2, 9):
        paint(ws.cell(row, c), None, fill=fill_section, border=thin)
    ws.row_dimensions[row].height = 32

    ws.print_area = f"A1:H{note_row}"
    ws.print_title_rows = f"{header_at}:{header_at}"
    finish_merges(ws)
    ws.page_setup.fitToHeight = 1
    # Named range so a later sheet can point at the grid.
    return ws


def build_evidence(wb):
    ws = wb.create_sheet("Evidence")
    # A holds a portrait photo (~270 px). B–F hold the caption and facts.
    set_widths(ws, [42, 22, 18, 16, 28, 36])
    setup_page(ws, "landscape", fit_height=0)
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.tabColor = "548235"
    ws.oddHeader.center.text = "Evidence"
    ws.sheet_view.showGridLines = False
    ws.page_setup.fitToWidth = 1

    merge(ws, 1, 1, 6)
    paint(ws.cell(1, 1), "EVIDENCE  ·  ONE PHOTO PER BLOCK", font=font_title, border=None, align=left)
    for c in range(2, 7):
        paint(ws.cell(1, c), None, border=None)
    ws.row_dimensions[1].height = 26

    merge(ws, 2, 1, 6)
    paint(
        ws.cell(2, 1),
        "Photos are the originals from the troubleshooting sheet, shown whole. Each block starts below the one before it.",
        font=font_sub, border=None, align=left,
    )
    for c in range(2, 7):
        paint(ws.cell(2, c), None, border=None)
    ws.row_dimensions[2].height = 32

    blocks = [
        portrait("01-led-fault-panel.png", "1   LED fault, before the head was changed", [
            ("Engine", "4", "Detector", "4", "Alarm", "LED fault"),
            ("Panel date", "Check the LCD", "Panel time", "Check the LCD"),
            ("Note", "Alarm on the main panel, engine 4 detector 4, LED fault."),
            ("Also in the frame", "The isolate sticker. The typed copy is on the Register sheet."),
        ]),
        portrait("02-replacement-heads.png", "2   Reconditioned head next to the head that came off", [
            ("Engine", "4", "Detector", "4", "Alarm", "LED fault"),
            ("Part", "Graviner Mk6", "State", "Reconditioned"),
            ("Note", "The note says the detector head sensor was replaced with a reconditioned unit."),
            ("Follow-up", "A replacement head is the case the manual page names for a cold-engine zero."),
        ]),
        portrait("03-comms-fault-engine4.png", "3   After reset: comms fault, same engine and detector", [
            ("Engine", "4", "Detector", "4", "Alarm", "Comms fault"),
            ("Panel date", "12/11/2026", "Panel time", "01:55"),
            ("Note", "Upon reset the alarm was still up, and the text had changed."),
            ("Check", "Confirm 01:55 and 12/11/2026 on the date line, then leave any correction in the case log."),
        ]),
        landscape("04-comms-fault-engine2.png", "4   Comms fault on engine 2 detector 4", [
            ("Engine", "2", "Detector", "4", "Alarm", "Comms fault"),
            ("Panel date", "12/11/2026", "Panel time", "22:12"),
            ("Note", "The note says this appeared after the engine 4 cables were changed, and calls it the next day. The panel date on this photo matches photo 3."),
            ("Panel", "Graviner Mk6 with the Kidde mark, keypad, and key switch. The sticker's first lines are in the frame again."),
        ]),
        landscape("05-address-wheels-a.png", "5   Address wheels", [
            ("What to type", "Both wheel digits, the engine, and the detector."),
            ("Note", "Some addresses were wrong. They were reset to the map, and the panel then showed all normal."),
            ("Record", "The register is the place for the digits. This photo is the picture of the wheels."),
        ]),
        portrait("06-address-wheels-b.png", "6   Address wheels, second head", [
            ("What to type", "Both wheel digits beside photo 5's head, once you know which head each photo is."),
            ("Note", "The two wheel photos were taken during the address check. The note does not name which detector each photo is."),
            ("Record", "Write the detector number in the case log when you identify the head."),
        ]),
        portrait("07-offset-menu.png", "7   Clean-air offset menu on the panel", [
            ("Menu", "Detector's offset menu"),
            ("Note", "Performed on engine 4 detectors 1 and 4."),
            ("Type from the LCD", "The engine number and detector number on this display go in the register. The note's detectors stay in the case log either way."),
            ("Wait", "Saving Configuration Data has to clear before the next detector. That line is on the manual photo."),
        ]),
        landscape("08-manual-zero-note.png", "8   Manual note photographed with the job", [
            ("Condition", "Zero the detectors before engine start, on a cold engine."),
            ("When", "Initial commissioning, or when a replacement unit is fitted."),
            ("Wait", "Saving Configuration Data appears for a few seconds. Wait until it clears before the next detector."),
        ]),
        landscape("09-manual-offset-flow.png", "9   Menu path on the same manual page", [
            ("Path", "Clean Air Offsets → 1. Clear Air Offsets — Zero Detector."),
            ("Then", "Enter engine number. Enter detector number."),
            ("Same step", "The written note calls this the clean air offset."),
        ]),
    ]

    row = 4
    for kind, filename, title, fields in blocks:
        row = add_block(ws, row, kind, IMG / filename, title, fields)
    ws.print_area = f"A1:F{row - 1}"
    ws.freeze_panes = "A4"
    finish_merges(ws)
    ws.page_setup.fitToHeight = 0
    return ws


def portrait(filename, title, fields):
    return ("portrait", filename, title, fields)


def landscape(filename, title, fields):
    return ("landscape", filename, title, fields)


def add_block(ws, row, kind, path, title, fields):
    pil = PILImage.open(path)
    orig_w, orig_h = pil.size
    pil.close()

    if kind == "portrait":
        show_w = 270
        show_h = int(show_w * orig_h / orig_w)
        # Caption row sits above the picture so the picture cannot cover it.
        paint(ws.cell(row, 1), None, fill=fill_section, border=thin)
        merge(ws, row, 2, 6)
        paint(ws.cell(row, 2), title, font=font_section, fill=fill_section, align=left)
        for c in range(3, 7):
            paint(ws.cell(row, c), None, fill=fill_section)
        ws.row_dimensions[row].height = 22
        row += 1
        img_row = row
        place_fields(ws, row, fields)
        img = XLImage(str(path))
        img.width = show_w
        img.height = show_h
        img.anchor = f"A{img_row}"
        ws.add_image(img)
        need = rows_for_px(show_h) + 1
        text_rows = field_rows(fields)
        span = max(need, text_rows)
        for r in range(img_row, img_row + span):
            if ws.row_dimensions[r].height is None:
                ws.row_dimensions[r].height = 15
            else:
                # Keep a field row that was given a taller height.
                ws.row_dimensions[r].height = max(ws.row_dimensions[r].height or 15, 15)
        # Force the image span to a known point height: 15 pt * span.
        # Field rows may be taller; extra height only adds clearance.
        for r in range(img_row, img_row + need):
            current = ws.row_dimensions[r].height or 15
            if current < 15:
                ws.row_dimensions[r].height = 15
        end = img_row + span
        gap = end
        ws.row_dimensions[gap].height = 12
        return gap + 1

    show_w = 760
    show_h = int(show_w * orig_h / orig_w)
    merge(ws, row, 1, 6)
    paint(ws.cell(row, 1), title, font=font_section, fill=fill_section, align=left)
    for c in range(2, 7):
        paint(ws.cell(row, c), None, fill=fill_section)
    ws.row_dimensions[row].height = 22
    row += 1
    row = place_fields(ws, row, fields)
    img_row = row
    img = XLImage(str(path))
    img.width = show_w
    img.height = show_h
    img.anchor = f"A{img_row}"
    ws.add_image(img)
    need = rows_for_px(show_h) + 1
    for r in range(img_row, img_row + need):
        ws.row_dimensions[r].height = 15
    end = img_row + need
    ws.row_dimensions[end].height = 12
    return end + 1


def field_rows(fields):
    return len(fields)


def place_fields(ws, row, fields):
    for field in fields:
        if len(field) == 6:
            b_l, b_v, d_l, d_v, f_l, f_v = field
            paint(ws.cell(row, 2), b_l, font=font_label, fill=fill_section, align=left)
            paint(ws.cell(row, 3), b_v, font=font_body, fill=fill_white, align=center)
            paint(ws.cell(row, 4), d_l, font=font_label, fill=fill_section, align=left)
            paint(ws.cell(row, 5), d_v, font=font_body, fill=fill_white, align=center)
            paint(ws.cell(row, 6), f"{f_l}: {f_v}", font=font_body, fill=fill_white, align=left)
            ws.row_dimensions[row].height = 20
        elif len(field) == 4:
            b_l, b_v, d_l, d_v = field
            paint(ws.cell(row, 2), b_l, font=font_label, fill=fill_section, align=left)
            paint(ws.cell(row, 3), b_v, font=font_body, fill=fill_white, align=center)
            paint(ws.cell(row, 4), d_l, font=font_label, fill=fill_section, align=left)
            merge(ws, row, 5, 6)
            paint(ws.cell(row, 5), d_v, font=font_body, fill=fill_white, align=center)
            paint(ws.cell(row, 6), None, fill=fill_white)
            ws.row_dimensions[row].height = 20
        elif len(field) == 2:
            label, value = field
            paint(ws.cell(row, 2), label, font=font_label, fill=fill_section, align=left)
            merge(ws, row, 3, 6)
            paint(ws.cell(row, 3), value, font=font_body, fill=fill_white, align=left)
            for c in range(4, 7):
                paint(ws.cell(row, c), None, fill=fill_white)
            ws.row_dimensions[row].height = 32 if len(value) > 90 else 22
        else:
            raise ValueError(field)
        row += 1
    return row


def build():
    wb = Workbook()
    build_job_aid(wb)
    build_case_log(wb)
    build_register(wb)
    build_evidence(wb)
    wb.properties.title = "Generator engine OMD troubleshooting"
    wb.properties.subject = "Graviner Mk6 fault layout rebuilt from the photo sheet"
    wb.properties.creator = "Marine engineering reference"
    # Drop the unused import's side effect by not touching GraphicalProperties.
    wb.active = wb["Job aid"]
    wb.save(OUT)
    return OUT


if __name__ == "__main__":
    path = build()
    print(path)

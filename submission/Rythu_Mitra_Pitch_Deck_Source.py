"""
Editable Pitch Deck Generator for Rythu Mitra (Scaler x Wispr Flow Voice AI Challenge).

Source of truth for:
  submission/Rythu_Mitra_Final_Pitch_Deck.pdf

Run:
  python submission/Rythu_Mitra_Pitch_Deck_Source.py
"""

import os
from reportlab.lib.colors import HexColor, white
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Table, TableStyle

WIDTH = 960
HEIGHT = 540

# Color System (Agritech Forest Emerald, Soft Mint, Harvest Amber)
DARK_GREEN = HexColor("#0C331B")
FOREST_GREEN = HexColor("#14532D")
PRIMARY_GREEN = HexColor("#15803D")
ACCENT_GREEN = HexColor("#22C55E")
BG_LIGHT = HexColor("#F4F9F4")
FOOTER_BG = HexColor("#EAF4EC")
SOFT_GREEN_BG = HexColor("#E8F5EC")
MINT_TEXT = HexColor("#DCFCE7")
MINT_BRIGHT = HexColor("#86EFAC")
SOFT_AMBER_BG = HexColor("#FFFBEB")
AMBER_BORDER = HexColor("#F59E0B")
AMBER_DARK = HexColor("#92400E")
AMBER_BODY = HexColor("#78350F")
CARD_BORDER = HexColor("#CBE2CF")
TEXT_DARK = HexColor("#0F172A")
TEXT_BODY = HexColor("#1E293B")
TEXT_MUTED = HexColor("#475569")
LINE_MUTED = HexColor("#CBD5E1")
RED_BG = HexColor("#FEF2F2")
RED_BORDER = HexColor("#FECACA")
RED_DARK = HexColor("#991B1B")

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_PDF = os.path.join(SCRIPT_DIR, "Rythu_Mitra_Final_Pitch_Deck.pdf")


def register_fonts():
    font_candidates = [
        ("DeckReg", r"C:\Windows\Fonts\segoeui.ttf"),
        ("DeckBold", r"C:\Windows\Fonts\segoeuib.ttf"),
        ("DeckItal", r"C:\Windows\Fonts\segoeuii.ttf"),
        ("DeckSemi", r"C:\Windows\Fonts\seguisb.ttf"),
        ("DeckMono", r"C:\Windows\Fonts\consola.ttf"),
    ]
    loaded = {}
    for name, path in font_candidates:
        if os.path.exists(path):
            try:
                pdfmetrics.registerFont(TTFont(name, path))
                loaded[name] = name
            except Exception:
                pass
    reg = loaded.get("DeckReg", "Helvetica")
    bold = loaded.get("DeckBold", "Helvetica-Bold")
    ital = loaded.get("DeckItal", "Helvetica-Oblique")
    mono = loaded.get("DeckMono", "Courier")
    return reg, bold, ital, mono


FONT_REG, FONT_BOLD, FONT_ITAL, FONT_MONO = register_fonts()

# ------------------------------------------------------------------------------
# Editable Metadata & Content Constants
# ------------------------------------------------------------------------------
PRESENTER_NAME = os.environ.get("PRESENTER_NAME", "Rythu Mitra Team")
PRESENTER_EMAIL = os.environ.get("PRESENTER_EMAIL", "")
HACKATHON_TRACK = "Scaler x Wispr Flow Voice AI Challenge"
REPO_URL = "https://github.com/KVRPavanShanmukh/Rythu-Mitra-Scaler-Hackhathon"
TOTAL_SLIDES = 15


def draw_para(c, html, x, y_top, max_w, font=FONT_REG, size=10.5, leading=14.2, color=TEXT_BODY, align=TA_LEFT):
    style = ParagraphStyle(
        "p",
        fontName=font,
        fontSize=size,
        leading=leading,
        textColor=color,
        alignment=align,
    )
    p = Paragraph(html, style)
    _, h = p.wrapOn(c, max_w, HEIGHT)
    p.drawOn(c, x, y_top - h)
    return h


def draw_card(c, x, y_top, w, h, fill=white, stroke=CARD_BORDER, radius=9, accent_top=None):
    c.saveState()
    c.setFillColor(fill)
    c.setStrokeColor(stroke)
    c.setLineWidth(1)
    c.roundRect(x, y_top - h, w, h, radius, stroke=1, fill=1)
    if accent_top:
        c.setFillColor(accent_top)
        c.rect(x + 6, y_top - 4, w - 12, 4, stroke=0, fill=1)
    c.restoreState()


def draw_pill(c, x, y_top, text, bg=SOFT_GREEN_BG, border=CARD_BORDER, fg=FOREST_GREEN, w=None):
    tw = pdfmetrics.stringWidth(text.upper(), FONT_BOLD, 8.2)
    pw = w or (tw + 20)
    c.saveState()
    c.setFillColor(bg)
    c.setStrokeColor(border)
    c.setLineWidth(0.8)
    c.roundRect(x, y_top - 18, pw, 18, 9, stroke=1, fill=1)
    c.setFillColor(fg)
    c.setFont(FONT_BOLD, 8.2)
    c.drawString(x + 10, y_top - 12, text.upper())
    c.restoreState()
    return pw


def draw_bullets(c, items, x, y_top, max_w, size=10.0, leading=13.5, gap=5, bullet_color=PRIMARY_GREEN, text_color=TEXT_BODY):
    cur_y = y_top
    for item in items:
        c.saveState()
        c.setFillColor(bullet_color)
        c.circle(x + 4, cur_y - 5.2, 2.1, stroke=0, fill=1)
        c.restoreState()
        h = draw_para(c, item, x + 13, cur_y, max_w - 13, font=FONT_REG, size=size, leading=leading, color=text_color)
        cur_y -= h + gap
    return y_top - cur_y


def draw_chrome(c, slide_num, section_tag, title, subtitle, right_badge=""):
    # Canvas background
    c.setFillColor(BG_LIGHT)
    c.rect(0, 0, WIDTH, HEIGHT, stroke=0, fill=1)

    # Top emerald stripe
    c.setFillColor(FOREST_GREEN)
    c.rect(0, HEIGHT - 6, WIDTH, 6, stroke=0, fill=1)
    c.setFillColor(ACCENT_GREEN)
    c.rect(WIDTH * 0.65, HEIGHT - 6, WIDTH * 0.35, 6, stroke=0, fill=1)

    # Section pill + right badge
    draw_pill(c, 40, HEIGHT - 16, section_tag)
    if right_badge:
        bw = pdfmetrics.stringWidth(right_badge, FONT_BOLD, 8.5) + 18
        c.saveState()
        c.setFillColor(white)
        c.setStrokeColor(CARD_BORDER)
        c.roundRect(WIDTH - 40 - bw, HEIGHT - 36, bw, 20, 6, stroke=1, fill=1)
        c.setFillColor(FOREST_GREEN)
        c.setFont(FONT_BOLD, 8.5)
        c.drawString(WIDTH - 40 - bw + 9, HEIGHT - 29, right_badge)
        c.restoreState()

    # Title & subtitle
    draw_para(c, f"<b>{title}</b>", 40, HEIGHT - 40, WIDTH - 80, font=FONT_BOLD, size=20.5, leading=24, color=DARK_GREEN)
    draw_para(c, subtitle, 40, HEIGHT - 66, WIDTH - 80, font=FONT_SEMI if "DeckSemi" in FONT_REG else FONT_REG, size=10.5, leading=14, color=PRIMARY_GREEN)

    # Divider
    c.setStrokeColor(CARD_BORDER)
    c.setLineWidth(1)
    c.line(40, HEIGHT - 86, WIDTH - 40, HEIGHT - 86)

    # Footer
    c.setFillColor(FOOTER_BG)
    c.rect(0, 0, WIDTH, 30, stroke=0, fill=1)
    c.setStrokeColor(CARD_BORDER)
    c.setLineWidth(0.8)
    c.line(0, 30, WIDTH, 30)
    c.setFillColor(TEXT_MUTED)
    c.setFont(FONT_REG, 8.8)
    c.drawString(40, 11, f"Rythu Mitra | {HACKATHON_TRACK} | {PRESENTER_NAME}")
    c.setFillColor(FOREST_GREEN)
    c.setFont(FONT_BOLD, 9.0)
    c.drawRightString(WIDTH - 40, 11, f"Slide {slide_num} / {TOTAL_SLIDES}")


FONT_SEMI = FONT_BOLD  # clean crisp bold weight alias for ParagraphStyle tags


def make_table(data, col_widths, row_font=9.2, header_bg=FOREST_GREEN):
    p_data = []
    hdr_style = ParagraphStyle("th", fontName=FONT_BOLD, fontSize=row_font, leading=row_font + 3, textColor=white)
    cell_style = ParagraphStyle("td", fontName=FONT_REG, fontSize=row_font, leading=row_font + 3.2, textColor=TEXT_BODY)
    for r_idx, row in enumerate(data):
        st = hdr_style if r_idx == 0 else cell_style
        p_data.append([Paragraph(str(cell), st) for cell in row])
    t = Table(p_data, colWidths=col_widths)
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), header_bg),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ("GRID", (0, 0), (-1, -1), 0.6, CARD_BORDER),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [white, HexColor("#F8FCF9")]),
            ]
        )
    )
    return t


# ==================== SLIDE BUILDERS ====================

def slide_1(c):
    c.setFillColor(DARK_GREEN)
    c.rect(0, 0, WIDTH, HEIGHT, stroke=0, fill=1)

    # Geometric botanical waves/circles
    c.saveState()
    c.setFillColor(HexColor("#14532D"))
    c.circle(WIDTH - 85, HEIGHT - 75, 175, stroke=0, fill=1)
    c.setFillColor(HexColor("#15803D"))
    c.circle(WIDTH - 35, 85, 125, stroke=0, fill=1)
    c.setFillColor(HexColor("#092714"))
    c.rect(0, 0, WIDTH, 92, stroke=0, fill=1)
    c.restoreState()

    draw_pill(c, 52, HEIGHT - 44, f"{HACKATHON_TRACK} — Final Submission", bg=ACCENT_GREEN, border=ACCENT_GREEN, fg=DARK_GREEN)

    draw_para(c, "<b>Rythu Mitra</b>", 52, HEIGHT - 82, 680, font=FONT_BOLD, size=44, leading=48, color=white)
    draw_para(
        c,
        "A Voice-First Multilingual Agricultural Assistant for South Indian Farmers",
        52,
        HEIGHT - 138,
        740,
        font=FONT_REG,
        size=18.5,
        leading=24,
        color=MINT_TEXT,
    )
    draw_para(
        c,
        "Built so small and marginal farmers can speak naturally across pauses, verify what was recognized before sending, and receive practical, safety-checked guidance by voice and screen.",
        52,
        HEIGHT - 196,
        720,
        font=FONT_REG,
        size=11.8,
        leading=16.5,
        color=HexColor("#BBF7D0"),
    )

    cards = [
        ("5 Languages Supported", "English (default en-IN), Telugu (te-IN), Tamil (ta-IN), Kannada (kn-IN), and Malayalam (ml-IN)."),
        ("5 Guided Agri Intents", "Crop Diversification & Risk Planning, Crop Loss, Schemes, Crop Disease, and Custom Questions."),
        ("Zero-Secret Reproducibility", "Runs with no .env or paid keys via docker compose up --build at http://localhost:3000."),
    ]
    cw, gap = 272, 20
    cy = 238
    for i, (head, body) in enumerate(cards):
        cx = 52 + i * (cw + gap)
        draw_card(c, cx, cy, cw, 92, fill=HexColor("#0F3E22"), stroke=ACCENT_GREEN, radius=9)
        draw_para(c, f"<b>{head}</b>", cx + 14, cy - 12, cw - 28, font=FONT_BOLD, size=11.5, leading=15, color=MINT_BRIGHT)
        draw_para(c, body, cx + 14, cy - 32, cw - 28, font=FONT_REG, size=10.0, leading=13.8, color=MINT_TEXT)

    # Presenter & Repository row (omit personal email unless explicitly provided)
    c.setStrokeColor(HexColor("#1E6B3A"))
    c.line(52, 84, WIDTH - 52, 84)
    meta = [
        ("CREATOR / TEAM", PRESENTER_NAME, 52, 320),
        ("PUBLIC GITHUB REPOSITORY", "github.com/KVRPavanShanmukh/Rythu-Mitra-Scaler-Hackhathon", 420, 480),
    ]
    if PRESENTER_EMAIL:
        meta = [
            ("CREATOR / PRESENTER", PRESENTER_NAME, 52, 250),
            ("CONTACT EMAIL", PRESENTER_EMAIL, 315, 250),
            ("PUBLIC GITHUB REPOSITORY", "github.com/KVRPavanShanmukh/Rythu-Mitra-Scaler-Hackhathon", 575, 340),
        ]
    for lbl, val, mx, mw in meta:
        draw_para(c, f"<b>{lbl}</b>", mx, 74, mw, font=FONT_BOLD, size=8.5, leading=11, color=MINT_BRIGHT)
        draw_para(c, val, mx, 58, mw, font=FONT_MONO if "github" in val else FONT_BOLD, size=10.5 if "github" not in val else 9.5, leading=13, color=white)

    c.setFillColor(HexColor("#BBF7D0"))
    c.setFont(FONT_REG, 8.8)
    c.drawString(52, 16, f"Rythu Mitra — {HACKATHON_TRACK}")
    c.setFont(FONT_BOLD, 9)
    c.drawRightString(WIDTH - 52, 16, f"Slide 1 / {TOTAL_SLIDES}")


def slide_2(c):
    draw_chrome(c, 2, "Problem Statement", "Why Smallholders Struggle With Digital Agricultural Tools", "Language, typing friction, and trapped advisory workflows isolate farmers from critical guidance", "AP: 88.6% Small & Marginal")

    barriers = [
        ("1. Language Barriers in Digital Agri Services", "Official scheme circulars, research contingencies, and portals are heavily English-centric or bureaucratic—creating immediate exclusion for Telugu, Tamil, Kannada, and Malayalam speakers."),
        ("2. Mobile Typing & Navigation Friction", "Composing detailed multi-sentence field symptoms on tiny mobile keyboards in sunlight is slow; farmers with limited digital literacy struggle with nested menus."),
        ("3. Weather Losses & Misrouted Triage", "After heavy rain or waterlogging destroys paddy, tools that mistake future-crop planning for compensation relief—or dump walls of text—fail next-season prevention."),
        ("4. Misinformation & Voice Error Risk", "Auto-submitting noisy transcripts or inventing chemical dosages, seed rates, yields, and payout guarantees harms farmers financially and agronomically."),
    ]
    y = 438
    for title, desc in barriers:
        draw_card(c, 40, y, 510, 88, accent_top=PRIMARY_GREEN)
        draw_para(c, f"<b>{title}</b>", 54, y - 13, 482, font=FONT_BOLD, size=11.5, leading=15, color=DARK_GREEN)
        draw_para(c, desc, 54, y - 32, 482, font=FONT_REG, size=9.8, leading=13.5, color=TEXT_BODY)
        y -= 97

    # Right panel: Real census chart + core gap
    draw_card(c, 570, 438, 350, 232, fill=SOFT_GREEN_BG)
    draw_para(c, "<b>Land Fragmentation Reality (MoA&amp;FW Census 2015–16)</b>", 584, 424, 322, font=FONT_BOLD, size=11.2, leading=14, color=DARK_GREEN)
    draw_para(c, "Share of operational holdings under 2 hectares (Small &amp; Marginal):", 584, 404, 322, font=FONT_REG, size=9.5, leading=13, color=TEXT_MUTED)

    # Bar 1: India
    draw_para(c, "<b>All India</b> (146.45M holdings; avg 1.08 ha)", 584, 378, 322, font=FONT_REG, size=9.5, leading=12, color=TEXT_DARK)
    c.setFillColor(HexColor("#D1E7D8"))
    c.roundRect(584, 344, 240, 16, 4, stroke=0, fill=1)
    c.setFillColor(PRIMARY_GREEN)
    c.roundRect(584, 344, 240 * 0.8608, 16, 4, stroke=0, fill=1)
    c.setFillColor(DARK_GREEN)
    c.setFont(FONT_BOLD, 10.5)
    c.drawString(832, 348, "86.08%")

    # Bar 2: Andhra Pradesh
    draw_para(c, "<b>Andhra Pradesh</b> (~8.52M holdings; 75.50 lakh S&amp;M)", 584, 326, 322, font=FONT_REG, size=9.5, leading=12, color=TEXT_DARK)
    c.setFillColor(HexColor("#D1E7D8"))
    c.roundRect(584, 292, 240, 16, 4, stroke=0, fill=1)
    c.setFillColor(ACCENT_GREEN)
    c.roundRect(584, 292, 240 * 0.886, 16, 4, stroke=0, fill=1)
    c.setFillColor(DARK_GREEN)
    c.setFont(FONT_BOLD, 10.5)
    c.drawString(832, 296, "~88.6%")

    draw_bullets(
        c,
        [
            "Marginal farmers (&lt;1 ha) represent 68.5% nationally and ~69.3% (59.04 lakh holdings) in Andhra Pradesh.",
            "Small plots cannot absorb repeated single-crop total losses without affordable, accessible risk guidance.",
        ],
        584,
        274,
        322,
        size=9.2,
        leading=12.6,
        gap=4,
    )
    draw_para(c, "Source: Ministry of Agriculture &amp; Farmers Welfare (pib.gov.in)", 584, 222, 322, font=FONT_ITAL, size=8.4, leading=11, color=TEXT_MUTED)

    draw_card(c, 570, 192, 350, 141, fill=SOFT_AMBER_BG, stroke=AMBER_BORDER)
    draw_para(c, "<b>Core Solution Gap Addressed</b>", 586, 176, 318, font=FONT_BOLD, size=11.8, leading=15, color=AMBER_DARK)
    draw_bullets(
        c,
        [
            "Voice-first input rather than keyboard forms.",
            "Mandatory human transcript review before acting.",
            "Step-by-step triage separating crop risk, relief &amp; disease.",
            "Strict refusal to invent chemical doses or payouts.",
        ],
        586,
        152,
        318,
        size=9.8,
        leading=13,
        gap=4,
        bullet_color=AMBER_BORDER,
        text_color=AMBER_BODY,
    )


def slide_3(c):
    draw_chrome(c, 3, "Our Solution", "Rythu Mitra: Speak Naturally, Verify Safely, Decide Wisely", "A farmer-controlled voice loop that balances spoken warmth with verifiable screen clarity", "Voice + Screen Sync")

    pillars = [
        ("1. Continuous Voice Input + Manual Verification", "Farmers tap Speak, talk naturally across pauses without cutoffs, review/edit the recognized draft inside SpokenDraftVerifier, listen back, and manually tap Confirm & Send. Typed FallbackTextInput is always available."),
        ("2. One-Question-at-a-Time Multi-Turn Triage", "Avoids dumping dense paragraphs. Classifies farmer intent first and gathers critical details incrementally via voice, text, or quick-reply chips—skipping any detail already given."),
        ("3. Two-Layer Output (Spoken voiceText vs. Screen text)", "Speaks short, calm sentences formatted for human listening (no URLs or markdown), while showing structured action steps, uncertainty warnings, and official government links on screen."),
        ("4. Agronomic Safety & Anti-Hallucination Guardrails", "Never fabricates crop varieties, seed rates, fertilizer/pesticide dosages, expected yields, or compensation sums. Guides farmers cleanly to RSKs, KVKs, and Agriculture Officers."),
    ]
    y = 438
    for title, body in pillars:
        draw_card(c, 40, y, 490, 88, fill=SOFT_GREEN_BG if title.startswith("4.") else white, accent_top=ACCENT_GREEN)
        draw_para(c, f"<b>{title}</b>", 54, y - 13, 462, font=FONT_BOLD, size=11.2, leading=14.5, color=DARK_GREEN)
        draw_para(c, body, 54, y - 31, 462, font=FONT_REG, size=9.6, leading=13.2, color=TEXT_BODY)
        y -= 97

    # Right UI Wireframe Card (Crisp Vector Product Preview — 100% selectable text)
    draw_card(c, 552, 438, 368, 379, fill=white, stroke=PRIMARY_GREEN, radius=12)
    draw_para(c, "<b>Rythu Mitra — Live Speak Workflow Preview</b>", 568, 424, 240, font=FONT_BOLD, size=10.8, leading=14, color=DARK_GREEN)
    draw_pill(c, 818, 426, "ID #582914", w=86)
    c.setStrokeColor(CARD_BORDER)
    c.line(568, 400, 904, 400)

    # Language & Mode strip
    draw_para(c, "Language: <b>Telugu (te-IN)</b>  |  Region: <b>Rayalaseema</b>", 568, 392, 336, font=FONT_REG, size=9.2, leading=12, color=PRIMARY_GREEN)

    # Draft Verifier mockup
    draw_card(c, 568, 370, 336, 98, fill=SOFT_GREEN_BG, stroke=CARD_BORDER, radius=8)
    draw_para(c, "<b>SPOKEN DRAFT VERIFIER (Never Auto-Submits)</b>", 580, 358, 312, font=FONT_BOLD, size=8.5, leading=11, color=FOREST_GREEN)
    draw_para(c, "\"Heavy rain destroyed my paddy; I do not expect government help. Which crop can I plant next year?\"", 580, 342, 312, font=FONT_REG, size=9.5, leading=13, color=TEXT_DARK)
    # Mock buttons
    c.setFillColor(PRIMARY_GREEN)
    c.roundRect(580, 282, 118, 20, 10, stroke=0, fill=1)
    c.setFillColor(white)
    c.setFont(FONT_BOLD, 8.5)
    c.drawCentredString(639, 289, "Confirm & Send")
    c.setFillColor(white)
    c.setStrokeColor(CARD_BORDER)
    c.roundRect(706, 282, 95, 20, 10, stroke=1, fill=1)
    c.setFillColor(FOREST_GREEN)
    c.drawCentredString(753.5, 289, "Edit / Listen")

    # Assistant Response Card
    draw_card(c, 568, 260, 336, 148, fill=white, stroke=CARD_BORDER, radius=8)
    draw_pill(c, 580, 248, "Crop Diversification & Risk", w=162)
    draw_para(c, "<b>Voice:</b> te-IN-ShrutiNeural", 755, 244, 140, font=FONT_REG, size=8.2, leading=11, color=PRIMARY_GREEN)
    draw_para(
        c,
        "I am sorry heavy rain damaged your paddy. Rather than repeating compensation questions, let us plan safer options step by step. First, what is your field irrigation availability?",
        580,
        222,
        312,
        font=FONT_REG,
        size=9.4,
        leading=13,
        color=TEXT_BODY,
    )
    chips = ["Rainfed only", "Borewell", "Limited irrigation", "I don't know"]
    cx = 580
    for ch in chips:
        cw = pdfmetrics.stringWidth(ch, FONT_BOLD, 8.0) + 14
        c.setFillColor(white)
        c.setStrokeColor(PRIMARY_GREEN)
        c.roundRect(cx, 124, cw, 18, 9, stroke=1, fill=1)
        c.setFillColor(FOREST_GREEN)
        c.setFont(FONT_BOLD, 8.0)
        c.drawString(cx + 7, 130, ch)
        cx += cw + 5

    # Bottom tabs + Custom Q bar
    draw_card(c, 568, 102, 336, 30, fill=FOOTER_BG, stroke=CARD_BORDER, radius=7)
    draw_para(c, "<b>● Speak</b>     History (Orig. Lang)     Notes     <font color='#92400E'><b>+ Custom Question</b></font>", 580, 92, 316, font=FONT_REG, size=8.8, leading=12, color=DARK_GREEN)


def slide_4(c):
    draw_chrome(c, 4, "Target Users & Market Opportunity", "Who We Serve & Verifiable Population Funnel", "Grounded in Government of India 10th Agriculture Census benchmark (2015–16)", "38.67M Regional Holdings")

    # Top Left: Target Users
    draw_card(c, 40, 438, 395, 166)
    draw_para(c, "<b>Primary &amp; Expansion Target Users</b>", 54, 424, 367, font=FONT_BOLD, size=11.5, leading=14.5, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>Initial Focus (Andhra Pradesh):</strong> Small &amp; marginal farmers preferring Telugu voice guidance and regional farm vocabulary.",
            "<strong>Accessibility Focus:</strong> Farmers with limited digital literacy facing English-heavy scheme notices or weather-induced crop losses.",
            "<strong>South India Expansion:</strong> Telangana (<font face='Courier'>te-IN</font>), Tamil Nadu (<font face='Courier'>ta-IN</font>), Karnataka (<font face='Courier'>kn-IN</font>), and Kerala (<font face='Courier'>ml-IN</font>), plus English default.",
        ],
        54,
        402,
        367,
        size=9.5,
        leading=13,
        gap=4,
    )

    # Top Right: SVG-style Vector Bar Chart of South India Holdings
    draw_card(c, 452, 438, 468, 166, fill=SOFT_GREEN_BG)
    draw_para(c, "<b>Operational Landholdings Across Target States (Agriculture Census 2015–16)</b>", 466, 424, 440, font=FONT_BOLD, size=10.8, leading=14, color=DARK_GREEN)
    bars = [
        ("Karnataka", 8.68, "8.68M (86.8 lakh)", HexColor("#64748B")),
        ("Andhra Pradesh", 8.52, "8.52M (7.55M S&M)", PRIMARY_GREEN),
        ("Tamil Nadu", 7.94, "7.94M (78.4% marginal)", HexColor("#64748B")),
        ("Kerala", 7.58, "7.58M (75.8 lakh)", HexColor("#64748B")),
        ("Telangana", 5.95, "5.95M (59.48 lakh)", HexColor("#64748B")),
    ]
    by = 392
    for st_name, val, label, col in bars:
        c.setFillColor(DARK_GREEN if st_name == "Andhra Pradesh" else TEXT_DARK)
        c.setFont(FONT_BOLD if st_name == "Andhra Pradesh" else FONT_REG, 9.2)
        c.drawString(466, by, st_name)
        max_bw = 205
        bw = (val / 9.0) * max_bw
        c.setFillColor(col)
        c.roundRect(560, by - 3, bw, 13, 3, stroke=0, fill=1)
        c.setFillColor(DARK_GREEN if st_name == "Andhra Pradesh" else TEXT_BODY)
        c.setFont(FONT_BOLD if st_name == "Andhra Pradesh" else FONT_REG, 8.8)
        c.drawString(560 + bw + 7, by, label)
        by -= 23

    # Bottom Funnel Table
    funnel_data = [
        ["Population Funnel Tier", "Size / Estimate", "Definition, Scope & Transparent Assumptions"],
        [
            "<b>1. Total Potential User Population</b>",
            "<b>146.45M</b> All India<br/>(<b>~38.67M</b> 5 South states)",
            "All operational landholdings nationwide (86.08% small &amp; marginal; avg 1.08 ha) and summed across AP, TS, TN, KA &amp; KL. Represents agricultural census holdings—NOT current smartphone users.",
        ],
        [
            "<b>2. Initial Addressable Segment</b>",
            "<b>7.55M (75.50 lakh)</b><br/>AP small &amp; marginal",
            "Andhra Pradesh marginal (59.04 lakh, &lt;1 ha) + small (16.46 lakh, 1–2 ha) holdings. Actual digital reach is a subset gated by smartphone/Android browser access and internet connectivity.",
        ],
        [
            "<b>3. Realistic First-Launch Pilot Target</b>",
            "<b>50–150 farmers</b><br/>(1–2 AP mandals)",
            "<b>Bottom-up planning target (NOT claimed traction):</b> Facilitated small-group Telugu demos with local networks/KVKs to measure real ASR accuracy and advisory utility before broader scaling.",
        ],
    ]
    t = make_table(funnel_data, [175, 165, 540], row_font=9.1)
    _, th = t.wrapOn(c, 880, 300)
    t.drawOn(c, 40, 256 - th)

    draw_para(
        c,
        "<b>Sources:</b> Ministry of Agriculture &amp; Farmers Welfare (GoI), <i>10th Agriculture Census 2015–16</i> (latest published consolidated national &amp; state operational holding benchmark; 11th Census 2021–22 all-India operational holding report pending) via <font face='Courier'>https://agcensus.nic.in</font>, <font face='Courier'>https://agriwelfare.gov.in</font>, and PIB (<font face='Courier'>https://pib.gov.in</font>).",
        40,
        58,
        880,
        font=FONT_REG,
        size=8.5,
        leading=11.5,
        color=TEXT_MUTED,
    )


def slide_5(c):
    draw_chrome(c, 5, "Product Journey", "How Rythu Mitra Works: End-to-End Farmer Interaction", "Guided 5-step loop separating spoken ease from comprehensive on-screen action checklists", "Continuous Mic + Draft Edit")

    steps = [
        ("01", "Consent & Setup", "Starts in English default. Optional location check suggests language (no auto-switch, no stored GPS). Setup 5–6 digit Farmer ID & region."),
        ("02", "Speak Across Pauses", "Tap Speak to start continuous Web Speech recognition in en-IN, te-IN, ta-IN, kn-IN, or ml-IN. Typed fallback always ready."),
        ("03", "Review & Confirm", "SpokenDraftVerifier displays editable live text with replay audio. Never auto-submits until farmer taps Confirm & Send."),
        ("04", "Intent & Multi-Turn", "Routes query cleanly into 5 agricultural intents and asks one missing detail per turn via voice, text, or option chips."),
        ("05", "Listen, Save & Ask", "Speaks concise voiceText aloud, preserves History in original language, saves to Notes, or takes Custom Questions anytime."),
    ]
    cw, gap = 164, 15
    y_top = 438
    for i, (num, head, desc) in enumerate(steps):
        x = 40 + i * (cw + gap)
        draw_card(c, x, y_top, cw, 168, accent_top=ACCENT_GREEN)
        c.setFillColor(PRIMARY_GREEN)
        c.circle(x + 22, y_top - 24, 11, stroke=0, fill=1)
        c.setFillColor(white)
        c.setFont(FONT_BOLD, 9.5)
        c.drawCentredString(x + 22, y_top - 27.5, num)
        draw_para(c, f"<b>{head}</b>", x + 38, y_top - 15, cw - 48, font=FONT_BOLD, size=10.5, leading=13, color=DARK_GREEN)
        draw_para(c, desc, x + 12, y_top - 48, cw - 24, font=FONT_REG, size=9.2, leading=12.8, color=TEXT_BODY)
        if i < 4:
            ax = x + cw + 2
            ay = y_top - 84
            c.setStrokeColor(PRIMARY_GREEN)
            c.setLineWidth(1.8)
            c.line(ax, ay, ax + 9, ay)
            c.setFillColor(PRIMARY_GREEN)
            p = c.beginPath()
            p.moveTo(ax + 11, ay)
            p.lineTo(ax + 6, ay + 4)
            p.lineTo(ax + 6, ay - 4)
            p.close()
            c.drawPath(p, fill=1, stroke=0)

    # Bottom dual cards
    draw_card(c, 40, 250, 430, 194, fill=SOFT_GREEN_BG)
    draw_para(c, "<b>Dual-Layer Output Separation (voiceText vs. text)</b>", 54, 236, 402, font=FONT_BOLD, size=11.5, leading=14.5, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>Spoken voiceText:</strong> Concise, warm summary formatted for natural TTS pacing; expands acronyms (<font face='Courier'>RSK → Rythu Seva Kendra</font>, <font face='Courier'>PMFBY → Pradhan Mantri Fasal Bima Yojana</font>) and strips URLs or long numbered disclaimers.",
            "<strong>Detailed Screen text + links:</strong> Full step-by-step checklists, field caveats, uncertainty warnings, and verified portal cards (<font face='Courier'>apagrisnet.gov.in</font>, <font face='Courier'>pmfby.gov.in</font>, <font face='Courier'>icar-crida.res.in</font>).",
            "<strong>Stop &amp; Replay Controls:</strong> Farmers can interrupt, pause, or replay spoken audio anytime.",
        ],
        54,
        214,
        402,
        size=9.5,
        leading=13.0,
        gap=5,
    )

    draw_card(c, 490, 250, 430, 194)
    draw_para(c, "<b>Privacy-Respecting Location &amp; Language UX</b>", 504, 236, 402, font=FONT_BOLD, size=11.5, leading=14.5, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>English Default (<font face='Courier'>en-IN</font>):</strong> Never guesses or forces a switch on load; persists explicit user language choice across refreshes.",
            "<strong>Opt-In Geolocation Hint:</strong> Only checks location when clicked, displays a non-binding confirmation banner (e.g., AP → Telugu), and keeps English cleanly if declined.",
            "<strong>Manual Override Anywhere:</strong> Region/vocabulary selectors and manual town/mandal inputs work smoothly with zero GPS required.",
        ],
        504,
        214,
        402,
        size=9.5,
        leading=13.0,
        gap=5,
    )


def slide_6(c):
    draw_chrome(c, 6, "Five-Language Experience", "Multilingual Voice Lock, Vocabulary & Honest Dialect Scope", "Dedicated recognition locales, preserved voice gender configuration, and isolated pronunciation rules", "5 Indian Languages")

    lang_table = [
        ["Language", "ASR Locale", "Primary Microsoft Voice (existing)", "Gender", "Regional Vocabulary Contexts (regionalVocabulary.js)"],
        ["<b>English (Default)</b>", "<font face='Courier'>en-IN</font>", "<font face='Courier'>en-IN-NeerjaExpressiveNeural</font>", "Female", "Indian English farm normalization (chilies → chilli, relief fund → compensation)"],
        ["<b>Telugu</b> (te)", "<font face='Courier'>te-IN</font>", "<font face='Courier'>te-IN-ShrutiNeural</font>", "Female", "Coastal Andhra, Rayalaseema, Uttarandhra, Telangana, Standard Telugu"],
        ["<b>Tamil</b> (ta)", "<font face='Courier'>ta-IN</font>", "<font face='Courier'>ta-IN-PallaviNeural</font>", "Female", "Chennai / Northern TN, Kongu Region, Madurai / Southern TN"],
        ["<b>Kannada</b> (kn)", "<font face='Courier'>kn-IN</font>", "<font face='Courier'>kn-IN-GaganNeural</font>", "Male", "Bengaluru / South KA, Mysuru, North Karnataka, Coastal Karnataka"],
        ["<b>Malayalam</b> (ml)", "<font face='Courier'>ml-IN</font>", "<font face='Courier'>ml-IN-MidhunNeural</font>", "Male", "Malabar, Central Kerala, Travancore / Southern Kerala"],
    ]
    t = make_table(lang_table, [120, 75, 225, 65, 395], row_font=9.1)
    _, th = t.wrapOn(c, 880, 260)
    t.drawOn(c, 40, 438 - th)

    draw_card(c, 40, 232, 432, 178, fill=SOFT_AMBER_BG, stroke=AMBER_BORDER)
    draw_para(c, "<b>Honest Distinction: Language vs. Vocabulary vs. Accents</b>", 54, 218, 404, font=FONT_BOLD, size=11.2, leading=14, color=AMBER_DARK)
    draw_bullets(
        c,
        [
            "<strong>Language Selection:</strong> Manually switching UI language immediately translates menus, guided conversations, and ASR locale.",
            "<strong>Regional Vocabulary Adaptation:</strong> Normalizes local farming words per sub-region (e.g., <i>chelo</i> / <i>madilo</i> / <i>chenu</i>) so classifiers understand colloquial speech.",
            "<strong>No District-Accent Synthesis Claimed:</strong> Neural voices output <b>standard Indian regional pronunciation</b>—not synthetic Rayalaseema, Kongu, or Malabar spoken accents.",
        ],
        54,
        196,
        404,
        size=9.4,
        leading=12.8,
        gap=4,
        bullet_color=AMBER_BORDER,
        text_color=AMBER_BODY,
    )

    draw_card(c, 488, 232, 432, 178, fill=SOFT_GREEN_BG)
    draw_para(c, "<b>Pronunciation Isolation &amp; Expressive Style Control</b>", 502, 218, 404, font=FONT_BOLD, size=11.2, leading=14, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>Strict Isolation (<font face='Courier'>agriculturalPronunciation.js</font>):</strong> Language-specific expanders keep 19 key concepts clear without leaking rules across languages or breaking <font face='Courier'>Urea/DAP/NPK</font> terms.",
            "<strong>9 Speaking Intentions (<font face='Courier'>speechStyle.js</font>):</strong> Maps <font face='Courier'>EMPATHETIC</font>, <font face='Courier'>CAUTIOUS</font>, <font face='Courier'>CURIOUS</font>, etc., to bounded prosody rates (<font face='Courier'>0.91–0.98</font>) so female/male timbre stays natural.",
            "<strong>Gender-Safe Browser Fallback:</strong> Never silently falls back to English or mismatched speaker gender if neural synthesis fails.",
        ],
        502,
        196,
        404,
        size=9.4,
        leading=12.8,
        gap=4,
    )


def slide_7(c):
    draw_chrome(c, 7, "Agricultural Intelligence", "Five Agricultural Intent Workflows With Negation Awareness", "Sentence-level negation prevents trapping diversification questions inside crop-loss compensation scripts", "intentClassifier.js")

    # Top Precedence Banner
    draw_card(c, 40, 438, 880, 126, fill=SOFT_GREEN_BG)
    draw_para(c, "<b>How Precedence &amp; Negation Fix Real Farmer Misrouting</b>", 54, 424, 852, font=FONT_BOLD, size=11.5, leading=14, color=DARK_GREEN)
    draw_para(
        c,
        "Farmers often describe past rain damage as context for future planning: <i>\"Heavy rain ruined my paddy, and I do not expect government help—which safer crop should I plant next?\"</i>",
        54,
        404,
        852,
        font=FONT_REG,
        size=9.8,
        leading=13,
        color=TEXT_BODY,
    )
    draw_card(c, 54, 376, 415, 50, fill=RED_BG, stroke=RED_BORDER, radius=6)
    draw_para(c, "<b>Negation Guard (5 Languages):</b> <font face='Courier'>COMPENSATION_NEGATION_PATTERNS</font> detects rejected govt help/relief and blocks compensation loops.", 64, 368, 395, font=FONT_REG, size=8.8, leading=12, color=RED_DARK)
    draw_card(c, 486, 376, 420, 50, fill=white, stroke=PRIMARY_GREEN, radius=6)
    draw_para(c, "<b>Explicit Mind-Switch Support:</b> If a farmer changes their mind mid-planning to ask for relief, <font face='Courier'>COMPENSATION_SWITCH_PATTERNS</font> transitions cleanly preserving location &amp; crop.", 496, 368, 400, font=FONT_REG, size=8.8, leading=12, color=DARK_GREEN)

    # 5 Intents grid (3 + 2 bottom)
    top3 = [
        ("1. Crop Diversification &amp; Risk Planning", "Collects irrigation, soil, acres, season &amp; waterlogging one step at a time across 5 languages; provides cautious candidate crops, drainage tips &amp; future loss checklist."),
        ("2. Crop-Loss &amp; Compensation", "Triggers when active relief is requested (and not negated). Gathers area, crop, acreage, extent, timing &amp; insurance status; routes to RSK &amp; official portals."),
        ("3. Government Schemes", "Guides farmers on seed subsidies, crop insurance &amp; income schemes—listing required Aadhaar, passbook, e-Crop/land documents without guessing deadlines."),
    ]
    w3 = 282
    for i, (head, desc) in enumerate(top3):
        x = 40 + i * (w3 + 17)
        draw_card(c, x, 298, w3, 114, accent_top=PRIMARY_GREEN)
        draw_para(c, f"<b>{head}</b>", x + 13, 283, w3 - 26, font=FONT_BOLD, size=10.8, leading=13.5, color=DARK_GREEN)
        draw_para(c, desc, x + 13, 250 if len(head) > 32 else 262, w3 - 26, font=FONT_REG, size=9.4, leading=12.8, color=TEXT_BODY)

    bot2 = [
        ("4. Crop Disease Assistance (CROP_DISEASE)", "Collects crop, visible symptom (yellowing, spots, wilting, pests), spread location &amp; field moisture. Gives safe sanitation &amp; drainage guidance while instructing farmers to show a sample to an Agriculture Officer—never prescribing chemical names or dosages."),
        ("5. General Farming &amp; Inline Custom Questions", "Covers general cultivation inquiries plus spontaneous mid-chat Custom Questions (soil health tests, nutrients, certified seeds, irrigation/drip, documents/1800-180-1551 helpline, spray safety, harvest &amp; storage) with one-tap resume back to prior guided topics."),
    ]
    w2 = 432
    for i, (head, desc) in enumerate(bot2):
        x = 40 + i * (w2 + 16)
        draw_card(c, x, 170, w2, 116, accent_top=ACCENT_GREEN)
        draw_para(c, f"<b>{head}</b>", x + 14, 155, w2 - 28, font=FONT_BOLD, size=11.0, leading=14, color=DARK_GREEN)
        draw_para(c, desc, x + 14, 134, w2 - 28, font=FONT_REG, size=9.5, leading=13, color=TEXT_BODY)


def slide_8(c):
    draw_chrome(c, 8, "Feature Spotlight", "Crop Diversification & Future Risk Planning Engine", "Replacing one-size-fits-all crop advice with structured multi-turn planning and explicit uncertainty warnings", "cropDiversificationEngine.js")

    # Left Column
    draw_card(c, 40, 438, 450, 126)
    draw_para(c, "<b>6 Field Dimensions Collected Progressively</b>", 54, 424, 422, font=FONT_BOLD, size=11.4, leading=14, color=DARK_GREEN)
    draw_para(c, "Asks one missing slot per turn, skips already known facts (e.g., location), and handles <i>\"I don't know\"</i> / <i>\"Not decided yet\"</i> safely without cascading errors:", 54, 405, 422, font=FONT_REG, size=9.5, leading=13, color=TEXT_BODY)
    draw_bullets(
        c,
        [
            "<b>Irrigation</b> (Rainfed / Limited Borewell / Borewell / Canal / Tank) &rarr; <b>Soil</b> (Red / Black / Sandy) &rarr; <b>Cultivated Acres</b> &rarr; <b>Sowing Season</b> &rarr; <b>Waterlogging / Storm History</b> + Confirmed Location.",
        ],
        54,
        366,
        422,
        size=9.3,
        leading=12.8,
        gap=3,
    )

    draw_card(c, 40, 298, 450, 246, fill=SOFT_GREEN_BG)
    draw_para(c, "<b>Illustrative Use Case: Dharmavaram (Sri Sathya Sai District)</b>", 54, 284, 422, font=FONT_BOLD, size=11.4, leading=14, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>Post-2022 District Reorganization (<font face='Courier'>locationContext.js</font>):</strong> Accurately resolves Dharmavaram, Kadiri, Penukonda, Hindupur, Puttaparthi, and Madakasira under <b>Sri Sathya Sai district</b> (never Anantapuramu), and disambiguates bare <i>\"Anantapur\"</i> without overwriting confirmed locations.",
            "<strong>Zero Mandal-Only Prescriptions:</strong> Never suggests planting any specific crop from the Dharmavaram name alone—explaining that borewell reliability, soil depth, and drainage vary plot by plot.",
            "<strong>Rainfed / Limited-Borewell Shortlist:</strong> Evaluates 2–4 candidate options (e.g., red gram, jowar, pearl millet, groundnut, or contingency horse gram/cowpea/cluster bean) with explicit root-rot caveats under standing water; avoids high-water paddy when water is rainfed, limited, or stagnant.",
            "<strong>5-Language Full Delivery:</strong> Complete localized reasoning and uncertainty warnings across EN, TE, TA, KN &amp; ML.",
        ],
        54,
        262,
        422,
        size=9.2,
        leading=12.6,
        gap=4,
    )

    # Right Column
    draw_card(c, 506, 438, 414, 182, fill=SOFT_AMBER_BG, stroke=AMBER_BORDER)
    draw_para(c, "<b>Seasonal Scope &amp; Uncertainty Safeguards</b>", 520, 424, 386, font=FONT_BOLD, size=11.4, leading=14, color=AMBER_DARK)
    draw_bullets(
        c,
        [
            "<strong>Three Separate Concepts:</strong> Distinguishes (1) <i>general regionally cultivated options</i>, (2) <i>historical ICAR-CRIDA / ANGRAU contingency reference</i>, and (3) <i>current-season sowing suitability</i> needing local RSK / KVK Reddipalli / AO inspection.",
            "<strong>No Live External Feeds:</strong> Explicitly discloses no live IMD forecasts, ANGRAU bulletins, soil lab records, or mandi prices are retrieved.",
            "<strong>Missing-Data Warnings:</strong> When soil, irrigation, or season is unknown, communicates material risk clearly and avoids <i>\"best for your land\"</i> claims.",
        ],
        520,
        402,
        386,
        size=9.3,
        leading=12.6,
        gap=4,
        bullet_color=AMBER_BORDER,
        text_color=AMBER_BODY,
    )

    draw_card(c, 506, 242, 414, 190)
    draw_para(c, "<b>Future Crop-Loss Documentation Checklist</b>", 520, 228, 386, font=FONT_BOLD, size=11.4, leading=14, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>1. Visual Evidence:</strong> Take clear dated photos/videos across damaged plots before clearing crop residue.",
            "<strong>2. Written Record:</strong> Note weather event date, crop growth stage, damage type (waterlogging, runoff, lodging), and approximate affected acres.",
            "<strong>3. Prompt Local Reporting:</strong> Inform nearest Rythu Seva Kendra (RSK) / Agriculture Officer and verify e-Crop registration.",
            "<strong>4. Conditional Insurance (If Enrolled):</strong> Check active policy rules via bank/insurer or <font face='Courier'>pmfby.gov.in</font> (helpline <font face='Courier'>14447</font>); no payouts are pre-guaranteed.",
        ],
        520,
        206,
        386,
        size=9.3,
        leading=12.6,
        gap=4,
    )


def slide_9(c):
    draw_chrome(c, 9, "User Capabilities & Security", "Custom Questions, Cross-Language Farmer Login & Notes", "Flexible spontaneous queries paired with client-side Farmer ID verification and local persistence", "PBKDF2-SHA256 + localStorage")

    cols = [
        {
            "title": "Inline Custom User Question",
            "accent": PRIMARY_GREEN,
            "fill": white,
            "bullets": [
                "Farmers are never restricted to predefined options—speak or type spontaneous questions mid-conversation via <i>\"Ask a Custom Question\"</i>.",
                "Editable draft confirmation + replay applies safely before sending custom queries.",
                "Detects 7 topics: soil testing, nutrients, seed germination, drainage, documents/1800-180-1551 helpline, spray safety, and harvest/storage.",
                "Shows a localized <b>\"Continue previous topic\"</b> chip so interrupted multi-turn flows resume cleanly without data loss.",
            ],
            "note": "Seamless integration across English, Telugu, Tamil, Kannada & Malayalam.",
            "note_bg": SOFT_GREEN_BG,
            "note_fg": FOREST_GREEN,
        },
        {
            "title": "Farmer ID & Multilingual Auth",
            "accent": ACCENT_GREEN,
            "fill": white,
            "bullets": [
                "Simple 5–6 digit Farmer ID (random or custom, with duplicate-ID auto-reassignment).",
                "Language-independent question keys (<font face='Courier'>village</font>, <font face='Courier'>first_crop</font>, <font face='Courier'>mother_name</font>, <font face='Courier'>school</font>) survive UI language switches.",
                "Answers hashed via Web Crypto <b>PBKDF2-SHA256</b> (100,000 iterations, random 16-byte salt) in the <b>exact language/script typed</b>—zero translation into app UI language.",
                "Non-enumerating generic login errors, per-tab session token digest, and 5-attempt / 120s lockout.",
            ],
            "note": "Scope Note: Browser localStorage protects casual shared-device access; NOT server-enforced or cloud auth.",
            "note_bg": SOFT_AMBER_BG,
            "note_fg": AMBER_DARK,
        },
        {
            "title": "Conversation History & Notes",
            "accent": PRIMARY_GREEN,
            "fill": white,
            "bullets": [
                "<b>History Tab (<font face='Courier'>HistoryView.jsx</font>):</b> Preserves full conversation transcripts stamped with the original conversation language.",
                "<b>Notes Tab (<font face='Courier'>NotesView.jsx</font>):</b> One-tap export of complete advisory transcripts + field summaries, or voice-dictated farmer reminders.",
                "<b>Persistence Across Refreshes:</b> Restores active conversation, Farmer ID history, and notes automatically on the same browser &amp; origin.",
                "<b>Per-ID Isolation:</b> Cross-farmer access inside local storage requires verified session token match.",
            ],
            "note": "Limitation: Browser/device storage only—not synced across phones until MongoDB backend.",
            "note_bg": SOFT_AMBER_BG,
            "note_fg": AMBER_DARK,
        },
    ]
    cw, gap = 282, 17
    for i, col in enumerate(cols):
        x = 40 + i * (cw + gap)
        draw_card(c, x, 438, cw, 384, fill=col["fill"], accent_top=col["accent"])
        draw_para(c, f"<b>{col['title']}</b>", x + 14, 422, cw - 28, font=FONT_BOLD, size=11.5, leading=14.5, color=DARK_GREEN)
        draw_bullets(c, col["bullets"], x + 14, 396, cw - 28, size=9.3, leading=12.8, gap=5)
        draw_card(c, x + 12, 114, cw - 24, 48, fill=col["note_bg"], stroke=AMBER_BORDER if col["note_bg"] == SOFT_AMBER_BG else CARD_BORDER, radius=6)
        draw_para(c, f"<b>{col['note']}</b>", x + 20, 105, cw - 40, font=FONT_REG, size=8.6, leading=11.5, color=col["note_fg"])


def slide_10(c):
    draw_chrome(c, 10, "Technology Architecture", "System Architecture & Multi-Provider Voice Synthesis", "Unified backend handler serving Docker Node, Vite dev plugin & Vercel with whole-response fallback", "Pluggable Provider Pipeline")

    # Architecture Flow Diagram Box
    draw_card(c, 40, 438, 880, 152, fill=white, stroke=PRIMARY_GREEN)
    # 3 architecture blocks + arrows
    blocks = [
        (54, 424, 254, 124, SOFT_GREEN_BG, PRIMARY_GREEN, "Frontend SPA (React 19 + Vite 6)", [
            "• Tailwind v4 responsive 3-tab UI + Voice Test",
            "• Web Speech API + SpokenDraftVerifier",
            "• intentClassifier + cropDiversificationEngine",
            "• agriAssistant + Custom Question Handler",
            "• localStorage + Web Crypto PBKDF2-SHA256",
        ]),
        (338, 424, 240, 124, white, CARD_BORDER, "Node / Serverless API Layer", [
            "• server/productionServer.js (Port 3000)",
            "• Serves dist/ static SPA + /healthz check",
            "• Shared handler: server/ttsHandler.js",
            "• server/tts/providerManager.js router",
            "• Vercel parity: api/tts.js &amp; providers.js",
        ]),
        (608, 424, 298, 124, SOFT_GREEN_BG, PRIMARY_GREEN, "TTS Providers &amp; Safe Fallback", [
            "1. existing (msedge-tts): Zero-key default",
            "2. sarvam (Bulbul v4-flash / v3): SARVAM_API_KEY",
            "3. google (Chirp 3 HD MP3): Service Account JSON",
            "4. HTTP 503 / Offline &rarr; Browser SpeechSynthesis",
            "• In-memory cache (120) + whole-response lock",
        ]),
    ]
    for bx, by, bw, bh, bfill, bstroke, btitle, blines in blocks:
        draw_card(c, bx, by, bw, bh, fill=bfill, stroke=bstroke, radius=8)
        draw_para(c, f"<b>{btitle}</b>", bx + 10, by - 10, bw - 20, font=FONT_BOLD, size=9.8, leading=13, color=DARK_GREEN)
        ty = by - 30
        for line in blines:
            draw_para(c, line, bx + 10, ty, bw - 20, font=FONT_REG, size=8.6, leading=11.5, color=TEXT_BODY)
            ty -= 17

    # Arrows
    for ax in (308, 578):
        c.setStrokeColor(PRIMARY_GREEN)
        c.setLineWidth(2)
        c.line(ax + 2, 362, ax + 24, 362)
        c.setFillColor(PRIMARY_GREEN)
        p = c.beginPath()
        p.moveTo(ax + 28, 362)
        p.lineTo(ax + 21, 366)
        p.lineTo(ax + 21, 358)
        p.close()
        c.drawPath(p, fill=1, stroke=0)

    # Bottom 2 cards
    draw_card(c, 40, 270, 430, 218)
    draw_para(c, "<b>Multi-Provider TTS &amp; Side-by-Side Test Utility (<font face='Courier'>/#/voice-test</font>)</b>", 54, 256, 402, font=FONT_BOLD, size=10.8, leading=14, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>Default (<font face='Courier'>TTS_PROVIDER=existing</font>):</strong> Routes to <font face='Courier'>msedge-tts</font> for zero-key startup across all 5 configured primary voices.",
            "<strong>Sarvam Bulbul Integration:</strong> Supports <font face='Courier'>bulbul:v4-flash</font> (all 5 locales, cross-language v4 personas for <font face='Courier'>te/ta/kn/ml</font>) and <font face='Courier'>bulbul:v3</font> (<font face='Courier'>rahul</font>/<font face='Courier'>priya</font>) via <font face='Courier'>SARVAM_API_KEY</font>.",
            "<strong>Google Chirp 3 HD Integration:</strong> Synthesizes MP3 cleanly across all 5 Indian locales while stripping unsupported SSML, rate, and pitch fields.",
            "<strong>Comparison Screen:</strong> Evaluates identical 3-sentence farm prompts across providers cleanly with zero browser fallback.",
        ],
        54,
        234,
        402,
        size=9.2,
        leading=12.6,
        gap=4,
    )

    draw_card(c, 490, 270, 430, 218, fill=SOFT_AMBER_BG, stroke=AMBER_BORDER)
    draw_para(c, "<b>Important: Implemented vs. Credential-Verified Cloud TTS</b>", 504, 256, 402, font=FONT_BOLD, size=10.8, leading=14, color=AMBER_DARK)
    draw_bullets(
        c,
        [
            "<strong>Implemented &amp; Mock-Tested:</strong> Sarvam and Google Cloud request builders, timeout guards, 429 retry metadata, cache keys, and provider fallback locks are implemented and pass mocked unit tests.",
            "<strong>Live Cloud Synthesis Pending Keys:</strong> Paid <font face='Courier'>SARVAM_API_KEY</font> and Google service account credentials are intentionally NOT shipped in the repo—live synthesis on those two providers requires user-supplied server credentials.",
            "<strong>Seamless No-Key Operation:</strong> When cloud keys are absent and <font face='Courier'>TTS_PROVIDER=existing</font> (default) or <font face='Courier'>browser</font>, the app never breaks.",
        ],
        504,
        234,
        402,
        size=9.2,
        leading=12.6,
        gap=5,
        bullet_color=AMBER_BORDER,
        text_color=AMBER_BODY,
    )


def slide_11(c):
    draw_chrome(c, 11, "Dependencies, Cost & Resilience", "External Dependencies, Operating Costs & Failure Plan", "Designed so paid keys are optional and provider failures never block the core farmer experience", "No Paid Key Required to Start")

    dep_data = [
        ["Dependency", "Purpose in System", "What If Unavailable or Expensive?", "Fallback Strategy Implemented Today"],
        [
            "<b>React 19 + Vite 6 + Node 20 + Docker</b>",
            "Frontend SPA, build pipeline, HTTP server &amp; containerized deployment (:3000).",
            "Docker Desktop unavailable on evaluator host or cloud serverless preferred.",
            "Starts identically via native Node (<font face='Courier'>npm run build &amp;&amp; npm start</font>) or Vercel serverless (<font face='Courier'>api/tts.js</font>).",
        ],
        [
            "<b>Browser Web Speech API</b>",
            "Continuous voice recognition (<font face='Courier'>en-IN</font>, <font face='Courier'>te-IN</font>, <font face='Courier'>ta-IN</font>, <font face='Courier'>kn-IN</font>, <font face='Courier'>ml-IN</font>).",
            "Unsupported in Firefox / restricted WebViews, or noisy wind prevents capture.",
            "Always-available typed <font face='Courier'>FallbackTextInput</font>, editable draft text box &amp; one-tap answer chips.",
        ],
        [
            "<b>Existing Edge TTS (<font face='Courier'>msedge-tts</font>)</b>",
            "Default zero-key server neural TTS synthesis via <font face='Courier'>/api/tts</font>.",
            "Unofficial Microsoft Edge consumer endpoint with <b>no SLA</b>; can fail offline or throttle.",
            "Whole-response fallback switches cleanly to same-language browser <font face='Courier'>SpeechSynthesis</font> + notice + screen text.",
        ],
        [
            "<b>Sarvam Bulbul &amp; Google Chirp 3 HD</b>",
            "Optional server-side commercial Indian neural TTS integrations.",
            "Requires paid accounts; per-character API charges grow with active audio volume.",
            "App starts with zero keys; missing credentials return safe HTTP <font face='Courier'>503</font>; switchable via <font face='Courier'>TTS_PROVIDER=auto|browser|disabled</font> &amp; cache.",
        ],
        [
            "<b>localStorage &amp; Web Crypto</b>",
            "Local Farmer IDs, PBKDF2 hashes, chat history &amp; farm notes.",
            "Device/browser-scoped only (no cross-phone sync); Web Crypto requires HTTPS/localhost.",
            "Core agricultural triage works immediately per device; post-hackathon MongoDB backend planned for cloud sync.",
        ],
    ]
    t = make_table(dep_data, [145, 175, 250, 310], row_font=8.6)
    _, th = t.wrapOn(c, 880, 310)
    t.drawOn(c, 40, 438 - th)

    draw_card(c, 40, 146, 432, 96, fill=SOFT_GREEN_BG)
    draw_para(c, "<b>Prototype Cost vs. Production Scale Cost</b>", 54, 134, 404, font=FONT_BOLD, size=10.8, leading=14, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>Prototype Today ($0 API Keys):</strong> Requires no <font face='Courier'>.env</font> or paid API keys; main UI, 5-language advice, and browser speech run without external billing.",
            "<strong>Production Scale Cost:</strong> Commercial TTS billing per character, server hosting &amp; managed MongoDB storage apply at scale (never claiming unlimited free production usage).",
        ],
        54,
        114,
        404,
        size=8.9,
        leading=12.2,
        gap=3,
    )

    draw_card(c, 488, 146, 432, 96, fill=SOFT_AMBER_BG, stroke=AMBER_BORDER)
    draw_para(c, "<b>Runtime Startup &amp; Browser Voice Caveats</b>", 502, 134, 404, font=FONT_BOLD, size=10.8, leading=14, color=AMBER_DARK)
    draw_bullets(
        c,
        [
            "<strong>No Secret Crash Risk:</strong> Unconfigured <font face='Courier'>sarvam</font>/<font face='Courier'>google</font> return structured HTTP <font face='Courier'>503 MISSING_CREDENTIALS</font> with zero exposed secrets or stack traces.",
            "<strong>Device Voice Variance:</strong> Fallback browser <font face='Courier'>SpeechSynthesis</font> voice availability and naturalness vary by OS/browser; readable text guidance always remains intact.",
        ],
        502,
        114,
        404,
        size=8.9,
        leading=12.2,
        gap=3,
        bullet_color=AMBER_BORDER,
        text_color=AMBER_BODY,
    )


def slide_12(c):
    draw_chrome(c, 12, "Safety, Trust & Limitations", "Agricultural Safety Guardrails & Honest System Limits", "Protecting farmers from unverified prescriptions while being transparent about prototype boundaries", "Conservative Guidance")

    draw_card(c, 40, 438, 432, 384, fill=white, accent_top=PRIMARY_GREEN)
    draw_para(c, "<b>Agronomic &amp; User Trust Safeguards</b>", 54, 422, 404, font=FONT_BOLD, size=12.0, leading=15, color=DARK_GREEN)
    draw_bullets(
        c,
        [
            "<strong>Zero Invented Prescriptions:</strong> Rythu Mitra never fabricates crop variety codes, seed rates, fertilizer kg/acre doses, pesticide brands/ml ratios, yields, or mandi price forecasts.",
            "<strong>No False Financial Guarantees:</strong> Never quotes rupee compensation amounts, fixed subsidy percentages, or unverified claim deadlines.",
            "<strong>Refuses \"Best Crop\" Overclaims:</strong> Even after collecting field inputs, frames crops strictly as <i>preliminary regional candidates</i> needing plot verification—never prescribing solely from mandal name.",
            "<strong>Explicit Missing-Information Warnings:</strong> When soil type, irrigation reliability, or sowing season is unknown, clearly states why that gap changes suitability and guides the farmer to soil testing / RSK review.",
            "<strong>Local Expert Verification Built-In:</strong> Every final crop, disease, compensation, and scheme card directs farmers to Rythu Seva Kendras (RSK), KVKs, or Agriculture Officers.",
        ],
        54,
        396,
        404,
        size=9.5,
        leading=13.2,
        gap=7,
    )

    draw_card(c, 488, 438, 432, 384, fill=SOFT_AMBER_BG, stroke=AMBER_BORDER)
    draw_para(c, "<b>Honest Limitations of the Current Prototype</b>", 502, 422, 404, font=FONT_BOLD, size=12.0, leading=15, color=AMBER_DARK)
    draw_bullets(
        c,
        [
            "<strong>Static Offline Knowledge Base Only:</strong> Currently retrieves <b>no</b> live IMD weather forecasts, live ANGRAU bulletins, live Soil Health Card APIs, or live market prices.",
            "<strong>Scoped Post-2022 District Mapping:</strong> Explicit reorganization rules cover Sri Sathya Sai district mandals (Dharmavaram, Kadiri, etc.) and bare Anantapur disambiguation; other districts use general location matching.",
            "<strong>Browser-Local Persistence Only:</strong> <font face='Courier'>localStorage</font> profiles and PBKDF2-SHA256 verification protect casual shared-device access cleanly, but cannot replace server-enforced auth or sync across devices.",
            "<strong>Hardware &amp; Voice Dependency:</strong> <font face='Courier'>msedge-tts</font> lacks a commercial SLA; browser speech recognition and fallback <font face='Courier'>SpeechSynthesis</font> depend on client browser support.",
            "<strong>Field Validation Pending:</strong> Real-world farmer listening sessions and formal agronomy specialist audits have not yet been executed.",
        ],
        502,
        396,
        404,
        size=9.5,
        leading=13.2,
        gap=7,
        bullet_color=AMBER_BORDER,
        text_color=AMBER_BODY,
    )


def slide_13(c):
    draw_chrome(c, 13, "Launch & Growth Roadmap", "Staged Launch Plan From AP Pilot to South India Scale", "Validating accuracy, language naturalness, and agronomic clarity with real farmers before scaling", "4-Stage Strategy")

    stages = [
        ("Stage 1", "Initial Local Pilot (Andhra Pradesh)", "50–150 Telugu-First Farmers", [
            "Demonstrate the app with small farmer groups in 1–2 AP mandals through local community networks.",
            "Measure real outdoor Web Speech recognition accuracy and draft-editing usability.",
            "Collect candid feedback on Telugu pacing, clarity, and voice vs. screen balance.",
        ], PRIMARY_GREEN, SOFT_GREEN_BG),
        ("Stage 2", "Improve &amp; Validate With Experts", "KVK / RSK / Agricultural Officers", [
            "Review regional crop guidance and seasonal advice with KVK staff, Rythu Seva Kendras (RSKs), and local AOs where appropriate.",
            "Refine native Telugu, Tamil, Kannada &amp; Malayalam agricultural terms with domain reviewers.",
            "Tune TTS provider &amp; speech formatting from actual pilot listening tests.",
        ], PRIMARY_GREEN, white),
        ("Stage 3", "South India Regional Expansion", "Tamil Nadu, Karnataka &amp; Kerala", [
            "Launch targeted community feedback pilots across Tamil (<font face='Courier'>ta-IN</font>), Kannada (<font face='Courier'>kn-IN</font>), and Malayalam (<font face='Courier'>ml-IN</font>) belts.",
            "Expand state-level crop contingency and public scheme portal knowledge.",
            "Build formal partnerships with state agricultural universities and farmer collectives.",
        ], PRIMARY_GREEN, SOFT_GREEN_BG),
        ("Stage 4", "Long-Term Platform Scale", "Cloud Sync &amp; Verified Live APIs", [
            "Migrate Farmer ID profiles, history &amp; notes from browser <font face='Courier'>localStorage</font> to backend API + <b>MongoDB</b>.",
            "Explore verified IMD weather alerts, Soil Health Card data &amp; regulated mandi rate feeds.",
            "Adopt SLA-backed commercial Indian neural TTS and offline-resilient PWA caching.",
        ], AMBER_BORDER, SOFT_AMBER_BG),
    ]
    cw, gap = 209, 14
    for i, (st, head, sub, buls, acc, fill) in enumerate(stages):
        x = 40 + i * (cw + gap)
        draw_card(c, x, 438, cw, 294, fill=fill, stroke=AMBER_BORDER if acc == AMBER_BORDER else CARD_BORDER, accent_top=acc)
        draw_pill(c, x + 12, 422, st, bg=SOFT_AMBER_BG if acc == AMBER_BORDER else SOFT_GREEN_BG, border=AMBER_BORDER if acc == AMBER_BORDER else CARD_BORDER, fg=AMBER_DARK if acc == AMBER_BORDER else FOREST_GREEN, w=68)
        draw_para(c, f"<b>{head}</b>", x + 12, 396, cw - 24, font=FONT_BOLD, size=10.8, leading=13.5, color=AMBER_DARK if acc == AMBER_BORDER else DARK_GREEN)
        draw_para(c, sub, x + 12, 366, cw - 24, font=FONT_BOLD, size=9.0, leading=11.5, color=AMBER_BORDER if acc == AMBER_BORDER else PRIMARY_GREEN)
        draw_bullets(c, buls, x + 12, 344, cw - 24, size=9.0, leading=12.4, gap=5, bullet_color=acc, text_color=AMBER_BODY if acc == AMBER_BORDER else TEXT_BODY)

    draw_card(c, 40, 128, 880, 76, fill=white, stroke=PRIMARY_GREEN)
    draw_para(c, "<b>Honest Milestone Boundary — Zero Invented Partnerships or Traction:</b>", 54, 115, 852, font=FONT_BOLD, size=10.2, leading=13, color=DARK_GREEN)
    draw_para(
        c,
        "<b>Built Today:</b> Working 5-language prototype, multi-turn agronomy triage, cross-language Farmer ID auth, Docker runtime &amp; pluggable TTS architecture.  |  <b>Future Roadmap (Not Yet Live):</b> Real KVK/government MOUs, pilot adoption data, MongoDB backend, and live weather/market API integrations.",
        54,
        96,
        852,
        font=FONT_REG,
        size=9.5,
        leading=13.2,
        color=TEXT_BODY,
    )


def slide_14(c):
    draw_chrome(c, 14, "Verification & Readiness", "Current Engineering Audit & Original Code Evidence", "Directly observed results from current codebase, test suite, Docker Compose runtime, and security audit", "Audit Verified")

    metrics = [
        ("26 / 26", "Automated Tests Passed", "npm test (0 failed, 0 skipped): 5-lang intents, crop planning, auth &amp; TTS mocks."),
        ("1,632", "Modules Built (0 Vulns)", "npm run build exited 0; npm audit --omit=dev returned 0 vulnerabilities."),
        ("3000", "Docker Runtime Healthy", "docker compose up --build served SPA (200), /healthz (200) &amp; safe 503."),
        ("15,956", "Original App Code Lines", "55 authored app files (17,939 incl. tests); excludes deps &amp; build output."),
    ]
    cw, gap = 208, 16
    for i, (big, lbl, desc) in enumerate(metrics):
        x = 40 + i * (cw + gap)
        draw_card(c, x, 438, cw, 102, fill=SOFT_GREEN_BG, accent_top=PRIMARY_GREEN)
        draw_para(c, f"<b>{big}</b>", x + 12, 424, cw - 24, font=FONT_BOLD, size=22, leading=24, color=FOREST_GREEN)
        draw_para(c, f"<b>{lbl}</b>", x + 12, 394, cw - 24, font=FONT_BOLD, size=10.0, leading=13, color=DARK_GREEN)
        draw_para(c, desc, x + 12, 376, cw - 24, font=FONT_REG, size=8.4, leading=11.5, color=TEXT_MUTED)

    # Left: LOC Table
    draw_card(c, 40, 322, 470, 268)
    draw_para(c, "<b>Original Qualifying Code Count (Non-Inflated Breakdown)</b>", 54, 308, 442, font=FONT_BOLD, size=11.0, leading=14, color=DARK_GREEN)
    loc_data = [
        ["Scope", "Files", "Code Lines (No Comments)", "Physical Lines"],
        ["<font face='Courier'>src/</font> (UI, i18n, Triage, Voice, Auth)", "46", "<b>14,554</b>", "16,148"],
        ["<font face='Courier'>server/</font> (HTTP Server &amp; TTS Adapters)", "7", "<b>1,394</b>", "1,641"],
        ["<font face='Courier'>api/</font> (Vercel Endpoints)", "2", "<b>8</b>", "23"],
        ["<b>Subtotal App Source</b>", "<b>55</b>", "<b>15,956</b>", "<b>17,812</b>"],
        ["<font face='Courier'>tests/</font> (<font face='Courier'>multilingual.test.mjs</font>)", "1", "<b>1,983</b>", "2,263"],
        ["<b>Total App + Tests</b>", "<b>56</b>", "<b>17,939</b>", "<b>20,075</b>"],
    ]
    lt = make_table(loc_data, [202, 48, 108, 86], row_font=8.6)
    _, lth = lt.wrapOn(c, 444, 240)
    lt.drawOn(c, 53, 286 - lth)
    draw_para(
        c,
        "Counting method: Automated script counting non-blank, non-comment lines (excluding <font face='Courier'>//</font>, <font face='Courier'>#</font>, <font face='Courier'>/* */</font>); strictly excludes <font face='Courier'>node_modules/</font>, <font face='Courier'>dist/</font>, <font face='Courier'>package-lock.json</font>, <font face='Courier'>submission/</font>, and docs.",
        54,
        104,
        442,
        font=FONT_REG,
        size=8.4,
        leading=11.5,
        color=TEXT_MUTED,
    )

    # Right: Verification Honesty Box
    draw_card(c, 526, 322, 394, 268, fill=SOFT_AMBER_BG, stroke=AMBER_BORDER)
    draw_para(c, "<b>Honest Evaluation Boundaries &amp; Git Status</b>", 540, 308, 366, font=FONT_BOLD, size=11.0, leading=14, color=AMBER_DARK)
    draw_bullets(
        c,
        [
            "<strong>What Tests Prove:</strong> Automated Node tests confirm intent classification, multi-turn slot state, safety exclusions, voice-locking, and cryptographic hashing using mocked TTS/HTTP where cloud keys are absent.",
            "<strong>What Tests Do NOT Claim:</strong> Automated passes are <b>not</b> live farmer trials, agricultural university sign-offs, or human listening ratings.",
            "<strong>Public GitHub &amp; Submission Sync:</strong> Repository <font face='Courier'>KVRPavanShanmukh/Rythu-Mitra-Scaler-Hackhathon</font> is verified <b>public</b>; latest local auth &amp; pitch deck files await final commit &amp; push.",
            "<strong>Zero Secrets Verified:</strong> No <font face='Courier'>.env</font> required or present; runtime safely serves main screen and <font face='Courier'>/healthz</font> out of the box.",
        ],
        540,
        282,
        366,
        size=9.0,
        leading=12.4,
        gap=5,
        bullet_color=AMBER_BORDER,
        text_color=AMBER_BODY,
    )


def slide_15(c):
    c.setFillColor(DARK_GREEN)
    c.rect(0, 0, WIDTH, HEIGHT, stroke=0, fill=1)
    c.saveState()
    c.setFillColor(HexColor("#14532D"))
    c.circle(85, 70, 170, stroke=0, fill=1)
    c.setFillColor(HexColor("#15803D"))
    c.circle(WIDTH - 65, HEIGHT - 75, 145, stroke=0, fill=1)
    c.restoreState()

    draw_pill(c, 48, HEIGHT - 42, "Thank You & Judge Verification", bg=ACCENT_GREEN, border=ACCENT_GREEN, fg=DARK_GREEN)
    draw_para(c, "<b>Voice-First Agricultural Triage Built Safely for South India</b>", 48, HEIGHT - 74, 840, font=FONT_BOLD, size=27, leading=32, color=white)
    draw_para(
        c,
        "Rythu Mitra brings 5-language voice interaction, manual transcript review, non-prescriptive crop diversification, cross-language Farmer ID security, and zero-key Docker reproducibility together—backed by transparent engineering evidence.",
        48,
        HEIGHT - 122,
        850,
        font=FONT_REG,
        size=12.0,
        leading=16.5,
        color=MINT_TEXT,
    )

    # Left Contact Card
    draw_card(c, 48, 354, 412, 232, fill=HexColor("#0F3E22"), stroke=ACCENT_GREEN, radius=10)
    draw_para(c, "<b>Project &amp; Presenter Details</b>", 64, 338, 380, font=FONT_BOLD, size=13.5, leading=17, color=MINT_BRIGHT)
    contact_lines = [
        ("Project:", "Rythu Mitra — Voice-First Agricultural Assistant"),
        ("Hackathon:", HACKATHON_TRACK),
        ("Team:", PRESENTER_NAME),
        *( [("Email:", PRESENTER_EMAIL)] if PRESENTER_EMAIL else [] ),
        ("GitHub:", REPO_URL),
        ("Run Demo:", "<font face='Courier'>docker compose up --build</font> &rarr; <font face='Courier'>http://localhost:3000</font>"),
        ("Voice QA:", "<font face='Courier'>http://localhost:3000/#/voice-test</font>"),
    ]
    cy = 310
    for k, v in contact_lines:
        draw_para(c, f"<font color='#86EFAC'><b>{k}</b></font> {v}", 64, cy, 380, font=FONT_REG, size=10.2, leading=13.5, color=white)
        cy -= 25

    # Right Authoritative Sources Card
    draw_card(c, 480, 354, 432, 232, fill=HexColor("#0F3E22"), stroke=ACCENT_GREEN, radius=10)
    draw_para(c, "<b>Authoritative Data &amp; Agricultural References</b>", 496, 338, 400, font=FONT_BOLD, size=13.5, leading=17, color=MINT_BRIGHT)
    refs = [
        "<b>10th Agriculture Census 2015–16 (MoA&amp;FW, GoI):</b> 146.45M holdings, 86.08% S&amp;M, AP 75.50 lakh S&amp;M &amp; state totals (latest published consolidated census) — <font face='Courier'>https://agcensus.nic.in</font>, <font face='Courier'>https://pib.gov.in</font>",
        "<b>Ministry of Agriculture &amp; Farmers Welfare:</b> Relief &amp; scheme resources — <font face='Courier'>https://agriwelfare.gov.in</font>",
        "<b>ICAR-CRIDA Contingency Plans:</b> District weather-aberration reference — <font face='Courier'>https://www.icar-crida.res.in</font>",
        "<b>ANGRAU &amp; AP Dept. of Agriculture:</b> State crop &amp; RSK guidance — <font face='Courier'>https://angrau.ac.in</font>, <font face='Courier'>https://www.apagrisnet.gov.in</font>",
        "<b>PMFBY Portal &amp; KRPH (Helpline 14447):</b> Conditional crop insurance — <font face='Courier'>https://pmfby.gov.in</font>",
    ]
    ry = 310
    for r in refs:
        h = draw_para(c, f"• {r}", 496, ry, 400, font=FONT_REG, size=9.2, leading=12.4, color=MINT_TEXT)
        ry -= h + 6

    draw_para(c, "<b>Thank You — Open for Judge Questions &amp; Live Demonstration</b>", 48, 92, 864, font=FONT_BOLD, size=14, leading=18, color=MINT_BRIGHT, align=TA_CENTER)

    c.setFillColor(HexColor("#BBF7D0"))
    c.setFont(FONT_REG, 8.8)
    footer_text = f"Rythu Mitra | {PRESENTER_NAME}" + (f" | {PRESENTER_EMAIL}" if PRESENTER_EMAIL else "")
    c.drawString(48, 20, footer_text)
    c.setFont(FONT_BOLD, 9)
    c.drawRightString(WIDTH - 48, 20, f"Slide 15 / {TOTAL_SLIDES}")


def build_pdf():
    os.makedirs(os.path.dirname(OUTPUT_PDF), exist_ok=True)
    c = canvas.Canvas(OUTPUT_PDF, pagesize=(WIDTH, HEIGHT))
    c.setTitle("Rythu Mitra — Final Hackathon Pitch Deck")
    c.setAuthor(PRESENTER_NAME)
    c.setSubject(HACKATHON_TRACK)

    slides = [
        slide_1, slide_2, slide_3, slide_4, slide_5,
        slide_6, slide_7, slide_8, slide_9, slide_10,
        slide_11, slide_12, slide_13, slide_14, slide_15,
    ]
    for idx, fn in enumerate(slides):
        fn(c)
        if idx < len(slides) - 1:
            c.showPage()
    c.save()
    print(f"Generated {OUTPUT_PDF} ({len(slides)} slides)")


if __name__ == "__main__":
    build_pdf()

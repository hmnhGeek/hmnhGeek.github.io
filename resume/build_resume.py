"""Builds the resume PDF: single column, real text, standard headings.

Run from anywhere:  python resume/build_resume.py   (needs PyMuPDF)
"""
from pathlib import Path

import fitz

OUT = Path(__file__).with_name("Himanshu-Sharma-Resume.pdf")

WIDTH, HEIGHT = fitz.paper_size("a4")
LEFT, RIGHT, TOP, BOTTOM = 42, 42, 40, 36
SIZE, LEAD = 9.5, 12.0
REGULAR, BOLD = fitz.Font("helv"), fitz.Font("hebo")

SITE = "https://hmnhgeek.github.io/"
CREDENTIAL = ("https://learn.microsoft.com/en-us/users/sharmahimanshu-6469/"
              "credentials/8442484c278e6dff")

doc = fitz.open()
page = None
y = 0


def new_page():
    global page, y
    page = doc.new_page(width=WIDTH, height=HEIGHT)
    y = TOP


def need(height):
    if y + height > HEIGHT - BOTTOM:
        new_page()


def put(x, baseline, text, font=REGULAR, size=SIZE, link=None):
    writer = fitz.TextWriter(page.rect)
    writer.append((x, baseline), text, font=font, fontsize=size)
    writer.write_text(page)
    width = font.text_length(text, fontsize=size)
    if link:
        rect = fitz.Rect(x, baseline - size, x + width, baseline + 2)
        page.insert_link({"kind": fitz.LINK_URI, "from": rect, "uri": link})
    return x + width


def wrap(text, font, size, width):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if line and font.text_length(trial, fontsize=size) > width:
            lines.append(line)
            line = word
        else:
            line = trial
    return lines + [line]


def paragraph(text, indent=0, bullet=False):
    global y
    lines = wrap(text, REGULAR, SIZE, WIDTH - LEFT - RIGHT - indent)
    need(LEAD * len(lines))
    for i, line in enumerate(lines):
        y += LEAD
        if bullet and i == 0:
            put(LEFT + 2, y, "\u2022")
        put(LEFT + indent, y, line)


def bullets(items):
    for item in items:
        paragraph(item, indent=12, bullet=True)


def labelled(label, text):
    global y
    need(LEAD)
    y += LEAD
    x = put(LEFT, y, f"{label}: ", BOLD)
    room = WIDTH - RIGHT - x
    words = text.split()
    first = ""
    while words and REGULAR.text_length(f"{first} {words[0]}".strip(), fontsize=SIZE) <= room:
        first = f"{first} {words.pop(0)}".strip()
    put(x, y, first)
    if words:
        paragraph(" ".join(words))


def heading(title):
    global y
    need(48)
    y += 18
    put(LEFT, y, title.upper(), BOLD, 10.5)
    page.draw_line((LEFT, y + 4), (WIDTH - RIGHT, y + 4), width=0.7)
    y += 4


def role(title, right, sub=None, link=None):
    global y
    need(44)
    y += LEAD + 3
    put(LEFT, y, title, BOLD, 10, link)
    put(WIDTH - RIGHT - REGULAR.text_length(right, fontsize=SIZE), y, right)
    if sub:
        y += LEAD
        put(LEFT, y, sub)


def contact_line(parts):
    """Centred line of (label, url) pairs separated by pipes."""
    global y
    sep = "  |  "
    total = sum(REGULAR.text_length(t, fontsize=SIZE) for t, _ in parts)
    total += REGULAR.text_length(sep, fontsize=SIZE) * (len(parts) - 1)
    x = (WIDTH - total) / 2
    y += LEAD
    for i, (text, url) in enumerate(parts):
        x = put(x, y, text, link=url)
        if i < len(parts) - 1:
            x = put(x, y, sep)


def centred(text, font, size, advance):
    global y
    y += advance
    put((WIDTH - font.text_length(text, fontsize=size)) / 2, y, text, font, size)


new_page()
centred("Himanshu Sharma", BOLD, 20, 18)
centred("Software Engineer", REGULAR, 11, 16)
y += 3
contact_line([
    ("Noida, India", None),
    ("himanshu.sharma.for.work@gmail.com", "mailto:himanshu.sharma.for.work@gmail.com"),
    ("hmnhgeek.github.io", SITE),
])
contact_line([
    ("linkedin.com/in/himanshu-sharma-93205b143",
     "https://www.linkedin.com/in/himanshu-sharma-93205b143/"),
    ("github.com/hmnhGeek", "https://github.com/hmnhGeek"),
])

heading("Summary")
paragraph(
    "Software Engineer with 6+ years of experience at 3 global enterprises: MetLife, American Express and Dell "
    "Technologies. Builds backend services in Java Spring Boot and Python, React front ends, "
    "MongoDB and SQL data layers, and event-driven workflows on Azure. GitHub Copilot "
    "certified, with a focus on software engineering with agentic AI.")

heading("Skills")
labelled("Languages", "Java, Python, JavaScript, TypeScript, C#, SQL")
labelled("Backend and APIs", "Spring Boot, Spring Security, JPA, REST APIs, FastAPI, ASP.NET Core, Node.js")
labelled("Frontend", "React, Redux, Redux-Saga, Next.js, Webpack")
labelled("Cloud, messaging and data", "Azure, Event Hub, Service Bus, Kafka Streams, MongoDB")
labelled("Tooling and delivery", "Git, GitHub, CI/CD, Cucumber, NGINX, Pivotal Cloud Foundry")
labelled("AI-assisted engineering", "Agentic AI, Claude, GitHub Copilot")

heading("Experience")
role("Software Engineer 2", "Apr 2025 - Present", "MetLife, Noida, India")
bullets([
    "Build and maintain a backend microservice in Java Spring Boot serving up to 10,000 requests a day, owning development, code reviews and CI/CD deployments, with 80-90% test coverage.",
    "Design asynchronous, event-driven workflows on Azure using Event Hub and Service Bus, with Kafka Streams for stream processing.",
    "Model and persist data with JPA, and automate acceptance testing with Cucumber.",
])
role("Engineer II", "Jul 2022 - Apr 2025", "American Express, Gurugram, India")
bullets([
    "Designed and built a payment and forecasting engine that automates timely payment releases and accrual bookings, cuts client onboarding from days to hours and produces consolidated reporting.",
    "Developed RESTful APIs in Java Spring Boot with the Stream API, Criteria Builders, native queries and Thymeleaf, and integrated Aspose for document processing and report automation.",
    "Built responsive React interfaces with Redux-Saga and Formik, and optimised builds with Webpack.",
    "Led the cloud migration of 3 projects (API, UI and Scheduler) from eCP to Hydra, improving scalability and cutting cost by about 10-25%.",
])
role("Software Engineer 2 (promoted from Software Engineer 1)", "Jul 2020 - Jul 2022",
     "Dell Technologies, Bengaluru, India")
bullets([
    "Built an internal tool that extends an NGINX load balancer to route traffic between production and non-production servers, with activity logging and role-based access control, cutting throttling time from hours to a few seconds.",
    "Created internal tools from scratch used by 3-5 teams and DevOps, including user analytics and health monitoring tools, using React, FastAPI, ASP.NET Core and MongoDB.",
])

heading("Projects")
role("CineBox", "Java 21, Spring Boot, React", link="https://github.com/hmnhGeek/cinebox")
bullets(["Self-hosted movie library that streams video to a React app, with an AES-256 encrypted catalogue and search by title, genre and cast."])
role("Data Structures and Algorithms", "Python, Java",
     link="https://github.com/hmnhGeek/Data-Structures-Algorithms")
bullets(["Ongoing problem-solving practice with over 6,000 commits since July 2024."])

heading("Certifications")
role("GitHub Copilot (GH-300), Microsoft", "Jun 2026 - Jun 2028", link=CREDENTIAL)

heading("Education")
role("B.Tech., Electronics and Communication Engineering", "2016 - 2020",
     "Shiv Nadar University, Greater Noida")

heading("Achievements")
bullets(["Winner, Smart India Hackathon 2019 (MathWorks): built drone-imagery software in MATLAB and Python to optimise traffic lights in real time, as part of a team of six."])

doc.set_metadata({"title": "Himanshu Sharma - Resume", "author": "Himanshu Sharma",
                  "subject": "Software Engineer"})
doc.subset_fonts()
doc.save(OUT, garbage=4, deflate=True)
print(f"{OUT.name}: {doc.page_count} page(s), last line at {y:.0f} of {HEIGHT:.0f}")

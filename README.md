<<<<<<< HEAD
# HR Analytics Dashboard

Full-stack HR analytics dashboard for SAP SuccessFactors OData data visualization.

## What it includes

- React + Tailwind frontend with a modern HR-friendly dashboard.
- Express backend that can fetch SAP SuccessFactors OData data with Basic Authentication.
- Mock data mode for local development.
- Table search, filtering, pagination, chart builder, Recharts visualization, and PDF export.
- Natural-language visualization generation for phrases like "show headcount by department as pie chart".

## Project structure

- `client/` - Vite + React + Tailwind UI.
- `server/` - Node.js + Express API.

## Setup

1. Install Node.js 18 or newer.
2. Install dependencies in both apps:

```bash
cd server
npm install

cd ../client
npm install
```

3. Configure the backend:

```bash
copy .env.example .env
```

4. Start the backend:

```bash
cd server
npm run dev
```

5. Start the frontend:

```bash
cd client
npm run dev
```

## SAP SuccessFactors configuration

Set these variables in `server/.env`:

- `SAP_BASE_URL` should point to the OData tenant, for example `https://apisalesdemo2.successfactors.eu`
- `SAP_USERNAME` can be set directly as `USERID@COMPANYID`
- Alternatively, set `SAP_USER_ID` and `SAP_COMPANY_ID` and the server will build the login for you
- `SAP_PASSWORD` is the shared password for the selected test user
- Set `SAP_USE_MOCK_DATA=false` to call the live OData endpoint

The app defaults to mock data so you can test the dashboard locally without SAP access.

## Supported fields

The dashboard is tuned for the hackathon objects and treats fields as either categorical or numeric for aggregation:

- User: `department`, `location`, `businessUnit`, `employeeStatus`, `displayName` are good group-by fields; `salary` and `compensation` are numeric fields for sum/average.
- Position: `department`, `location`, `businessUnit`, `costCenter`, `positionTitle` are good group-by fields; `headcount` and `salaryBand` are numeric fields for sum/average.

Aggregation works like this:

- Count groups records by the selected field and returns the number of rows in each bucket.
- Sum and Average require a numeric field and aggregate only the values in that column.

Chart selection works like this:

- Auto mode chooses Bar when the grouped result has fewer than 6 categories.
- Auto mode chooses Pie when the grouped result has 6 or more categories.
- The user can override Auto and force Bar or Pie from the chart builder.

## API endpoints

- `GET /api/data/User`
- `GET /api/data/Position`
- `POST /api/visualization/interpret`

## Notes

- The backend expects SAP OData entities to be available at `/odata/v2/User` and `/odata/v2/Position`.
- The PDF export is handled in the frontend and includes both the generated chart and the current dataset table.
=======
# INTEGRTR × LPU Hackathon 2026

**Team 02** · Repository: `lpu_hackathon_2026_team_02`

> **📌 Read this first: this repo is for your code, not just the brief.**
> 
> 
> This is your team's real working repository for the hackathon. Push all your work here from the start:
> commit and push your code continuously as you build, use the repo to share code within your team,
> and make your final submission from here. Do not wait for anyone to tell you to push. Every change you
> make during the hackathon belongs here, from the first commit to the final submission.
> 

> 💬 **Team coordination on Slack (optional).**  
> **Step 1 — Join the INTEGRTR Academy Slack workspace:** **[join.slack.com/integrtracademy](https://join.slack.com/t/integrtracademy/shared_invite/zt-419hsdnxz-973LBGYf3~s4fpXmsNVElA)**.  
> **Step 2 — Then click your team channel:** **[#coordination-team-2](https://integrtracademy.slack.com/archives/C0BC45CTJTX)**.  
> Use this channel to coordinate within your team, reach the organizers, and share things quickly during the hackathon if you like.

## 👥 Team Members

| Name | Email |
| --- | --- |
| Aniket Kumar Sharma | aniketkrsharmaaks@gmail.com |
| Ashish Kumar | ashish78337@gmail.com |
| Preet Singh | preetrana1263@gmail.com |
| Pulkit Guleria | pulkit005guleria@gmail.com |
| Roshan Kumar | roshan.singh250705@gmail.com |
| Shikhar Agrawal | shikharsatna05@gmail.com |
| Shivam Ojha | ojha6677ojha@gmail.com |
| Srijan Jaiswal | jaiswalsrijan91@gmail.com |
| Vansh Tyagi | tyagivansh001@gmail.com |
| Yuvraj Gupta | yuvrajhardoi@gmail.com |

---

## 🎯 Hackathon Track

### Track 2: Self-Service Reporting and Visualization on SuccessFactors Data

**Problem.** HR teams sit on rich SuccessFactors data (employee/user records and position structure) but getting a simple chart out of it (headcount by department, users by location, positions by status) usually means exporting to a spreadsheet or filing a request with an analyst. SuccessFactors exposes this data through OData APIs, so the raw material is accessible. What is missing is a lightweight tool that lets a non-technical HR user pull the data, shape it, and produce a chart they can hand to leadership, without touching a spreadsheet or an analyst.

**The challenge.** Build a lightweight reporting tool with three parts:

1. **Data connection and table view.** Let the user **select** a SuccessFactors OData object, pull its records with basic filtering, and display the result in a **data table**. The user works with **one object at a time** — they pick the object they want, and everything downstream (filtering, aggregation, charting) operates on that selected object. The supported objects and their fields are listed in the field guide.
2. **Analyze and visualize (the core of this track).** Let the user build a chart from the pulled data:
    - Select the **field to group by** (the category / X axis).
    - Select an **aggregation** (this is required, not optional): **count** of records per group is the baseline; **sum** or **average** must be available for any field that is genuinely numeric, in which case the user also selects the **numeric field** to aggregate.
    - The app then **chooses an appropriate chart type automatically** based on the selected field and aggregation — for example, a low-cardinality category renders well as a pie or bar, while a field with many distinct values calls for a bar chart. The user can override the suggestion, but the sensible default should require no manual tuning. **Bar** and **pie** are the minimum supported types.
    - Render the chart from the aggregated result.
    
    The aggregation always operates on the **fields the user selects** on the currently selected object: the group-by field defines the buckets, and the aggregation (count, or sum/average over a chosen numeric field) defines the value per bucket.
    
3. **Export.** Export the chart (and ideally the underlying table) as a **PDF**.

**Bonus: natural-language visualization.** This applies **only after data is already in the table**. The user types a request in plain language (for example, "headcount by department as a bar chart") and the app produces the corresponding chart spec (group-by field, aggregation, numeric field where relevant, and chart type) and renders it through the same chart engine. The NLP layer does not fetch or query data. It only drives the visualization step on data already pulled.

**What we actually care about (where the points are).** Connecting to the API and showing a table is the baseline. Every team will do it, so it does not separate anyone. The differentiator is the **analyze step**, and specifically **aggregation** plus the app picking the right chart for the data. The supported data is almost entirely categorical (department, location, job code, status, manager). A meaningful chart of this data is therefore an *aggregate*: count of records grouped by department, count grouped by status, and so on. A tool that tries to plot raw individual rows on an X/Y plane produces nothing useful. We want to see correct group-by plus aggregation on the user-selected fields, and a tool that selects a sensible chart type for the result.

**In scope:** letting the user select a supported object and pull its data; basic filtering; data table view; a chart builder with bar and pie, a user-selected group-by field, a required aggregation step (with numeric-field selection for sum/average), and automatic (overridable) chart-type selection; PDF export. NLP visualization as bonus.

**Out of scope:** any commercial-BI-tool feature set (drag-and-drop calculated fields, linked dashboards, and so on); supporting SF objects beyond the supported ones in the field guide; combining or joining objects; saved reports or scheduling; auth/SSO; production deployment; chart types beyond bar and pie unless time allows; using NLP to fetch or query data (the bonus is visualization only).

**Constraints.**

- Team size: [?]. Duration: 6 hours. Submission cutoff: [time + timezone].
- SuccessFactors access via OData on the shared preview tenant, **read-only** for this track. Teams get **real seeded data** for the supported objects with enough rows and variety to produce non-trivial charts.
- Any framework or chart library (Recharts, Chart.js, D3, Plotly, and so on). AI app builders and AI-assisted IDEs are permitted and encouraged.
- PDF export by any method (client-side or server-side).

**Deliverables.**

- **Live demo** (3-minute recorded video as fallback): select an object and pull its data, build at least one bar chart and one pie chart using group-by plus aggregation, demonstrating the app's automatic chart-type selection (overriding where needed to show both bar and pie), and export a chart to PDF. Demo the NLP path if attempted.
- **Public repo** with README and setup steps.
- **One short note**: which fields you support for grouping and aggregation, how your aggregation works, and how the app decides which chart type to use.

**Judging criteria (weights):**

- **Analyze and visualize engine**, correct group-by plus aggregation (count baseline, sum/average where numeric), sensible automatic chart-type selection appropriate to the field/aggregation, working bar and pie, sensible field selection: **35%**
- **Data connection, table, and filtering** against real SF OData on the selected object: **25%**
- **PDF export** quality and reliability: **15%**
- **Usability** for a non-technical HR user: **15%**
- **Demo and explanation:** **10%**
- **Bonus: natural-language visualization**, up to **+10%** (caps total at 100, treated as a topping/tiebreaker).

**Resources to provide (organizers):**

- SF OData docs and the specific endpoints for the supported objects (**User** and **Position**).
- Sample credentials and real seeded data with enough volume and variety to chart (a handful of records makes for a meaningless pie chart, seed dozens across several departments, locations, and statuses).
- A per-object field guide marking which fields are **categorical** (valid for group-by) and which are genuinely **numeric** (valid for sum/average). This single doc saves teams from discovering the aggregation problem the hard way.
- The list of permitted AI tools.
- One example natural-language-to-chart-spec prompt for the bonus.

**Timeline (6h):**

- **H0**: Kickoff, distribute access, teams verify SF OData auth and a first data pull.
- **H1 checkpoint**: Every team can select an object and display its rows in a table. (Catch OData auth and pagination failures early. This is the common silent killer.)
- **H3 checkpoint**: Chart engine renders one aggregated chart (group-by plus count) with the chart type selected automatically.
- **H4:30 checkpoint**: Second chart type plus PDF export working.
- **H5:30**: Submission cutoff (repo plus video).
- **H6**: Live demos.

---

## 🔑 System Access (SAP SuccessFactors)

Shared sandbox test users for this track. Auth is HTTP Basic: username format `USERID@COMPANYID`, with the password from the table. Coordinate within your track so two teams do not use the same user at the same time.

- **Company ID:** `SFCPART001143`
- **Platform URL:** https://salesdemo.successfactors.eu
- **API base URL (OData):** https://apisalesdemo2.successfactors.eu
- **Auth:** Basic auth, username `LPU_USER_n@SFCPART001143`, password from the table below
- **API docs:** https://help.sap.com/docs/successfactors-platform/sap-successfactors-api-reference-guide-odata-v2/about-sap-successfactors-odata-apis-v2

| User ID | Password |
| --- | --- |
| LPU_USER_1 | `Xyaeee716#` |
| LPU_USER_2 | `Utamgk638!` |
| LPU_USER_3 | `Vzliuz455%` |
| LPU_USER_4 | `Avhtud378!` |
| LPU_USER_5 | `Nzyldm359%` |
| LPU_USER_6 | `Efrtjc710@` |
| LPU_USER_7 | `Ccvpen358!` |
| LPU_USER_8 | `Jzfjcj025%` |
| LPU_USER_9 | `Zrxfqd182!` |
| LPU_USER_10 | `Wtsdkb757@` |
>>>>>>> 5424bb1d744c3097dd7c5a1bc7ea29751cec7cb2

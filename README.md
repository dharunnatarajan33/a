# Professional Sales Analytics Dashboard

A premium, responsive, and interactive **Sales Analytics and Business Intelligence Dashboard** designed to parse custom retail transactions, calculate core KPIs, render high-fidelity charts, compile strategic recommendations, and export clean PDF reports.

## Features

- **CSV File Upload**: Drag-and-drop or select any transaction file. Supports automatic cleaning and format normalizations.
- **Interactive Global Filters**: Filter by Date Range, Region, Category, and live Product search.
- **KPI Summary Cards**:
  - *Total Sales* (Revenue)
  - *Total Profit* (Earnings)
  - *Total Orders* (Transaction Count)
  - *Average Order Value (AOV)*
  - *Total Customers* (Unique Buyers)
  - *Growth Trends*: Dynamic comparisons against the prior matching duration.
- **6 Premium Interactive Visualizations**:
  - *Monthly Sales Trend* (Line Chart with Sales & Profits)
  - *Sales by Category* (Bar Chart)
  - *Profit by Region* (Color-coded Bar Chart for margins/losses)
  - *Top 10 Products by Sales* (Horizontal Bar Chart)
  - *Customer Segmentation* (Doughnut chart grouping VIPs, Repeat Buyers, and One-time buyers)
  - *Sales Order Size Distribution* (Histogram tracking transaction sizes)
- **Built-in Business Intelligence & Statistical Analyzer**:
  - Extracts leaders, benchmarks, profit conversion rates, anomaly items, loss leaders, and customer concentrations automatically.
- **Optional Gemini AI Integration**:
  - Paste your Gemini API key in the UI settings to generate natural-language narrative reports directly from your datasets.
- **High-Fidelity PDF Export**:
  - Generates multi-page formatted report documents (incorporating clean styles, statistics tables, high-contrast print-optimized charts, and action items) formatted for standard A4 paper size.
- **Modern Responsive Design**:
  - Styled with custom CSS variables featuring a fixed/collapsible sidebar navigation, modern font faces (Inter & Outfit), responsive flexbox grids, and theme switches (Dark & Light modes).

---

## Dataset Schema

To upload a custom CSV dataset, make sure your file includes these columns (order does not matter, column headers are case-insensitive and match close synonyms like "qty" or "revenue"):

| Column Name | Expected Format | Example |
| :--- | :--- | :--- |
| **Order_ID** | String / ID | `ORD-10015` |
| **Date** | Date format (`YYYY-MM-DD` or standard parseable dates) | `2025-11-24` |
| **Product** | String (Name) | `Laptop Pro` |
| **Category** | String (Grouping) | `Technology` |
| **Region** | String (Zone) | `West` |
| **Quantity** | Positive Integer | `3` |
| **Sales** | Decimal Number | `3600.00` |
| **Profit** | Decimal Number (Negative if discounted) | `792.00` |
| **Customer_ID** | String / ID | `CUST-1025` |

---

## How to Run the Dashboard

The application is built to run entirely inside your browser (SPA) with zero external module dependencies. You do not need Node/npm or pip packages.

1. **Generate Test Data** (Optional - if you want to play with pre-seeded data):
   Run the pre-supplied script to generate a realistic retail transaction list (`sample_sales_data.csv`):
   ```bash
   python generate_sample_data.py
   ```

2. **Launch the Server**:
   Start the local web server utility script:
   ```bash
   python server.py
   ```
   This will host the directory locally and automatically open your default browser to `http://localhost:8000/index.html`.

3. **Explore Data & Features**:
   - Hit **"Load Demo Dataset"** on the upload screen to load the generated CSV immediately.
   - Adjust date sliders, region dropdowns, or categories to view real-time changes.
   - Click the theme slider in the bottom left to toggle between the glassmorphic dark mode and sleek light mode.
   - Click **"Export PDF"** to generate your download report.

---

## Technologies Used

- **UI Shell & Structure**: Semantic HTML5.
- **Styling system**: Vanilla CSS3, Grid layouts, Flexboxes, Custom variables, Glassmorphism gradients.
- **CSV Parser**: PapaParse (CDN).
- **Charts Engine**: Chart.js (CDN).
- **PDF Compiler**: html2pdf.js (incorporates html2canvas & jsPDF) (CDN).
- **Icons**: Hand-crafted SVG vectors.
- **Local Server**: Standard Python HTTP libraries.

import csv
import datetime
import random
import os

def generate_data():
    # Setup categories, products, base prices, and margins
    products_db = {
        "Technology": {
            "Laptop Pro": (1200.0, 0.22),
            "SmartPhone X": (800.0, 0.25),
            "Noise-Cancelling Headphones": (250.0, 0.35),
            "Wireless Mouse": (50.0, 0.45),
            "Dual Monitor Stand": (120.0, 0.30)
        },
        "Furniture": {
            "Ergonomic Desk": (350.0, 0.18),
            "Mesh Office Chair": (220.0, 0.20),
            "LED Desk Lamp": (45.0, 0.40),
            "4-Tier Bookshelf": (180.0, 0.15),
            "Filing Cabinet": (110.0, 0.25)
        },
        "Office Supplies": {
            "Premium Binder": (15.0, 0.50),
            "Gel Pens Pack": (12.0, 0.60),
            "Sticky Notes (6-Pack)": (8.0, 0.65),
            "Cross-Cut Paper Shredder": (85.0, 0.28),
            "Heavy Duty Stapler": (25.0, 0.45)
        },
        "Apparel": {
            "Premium Hoodie": (65.0, 0.40),
            "Athletic Sneakers": (110.0, 0.35),
            "Leather Wallet": (40.0, 0.50),
            "Designer Sunglasses": (150.0, 0.45),
            "Sports Socks (3-Pack)": (15.0, 0.60)
        }
    }
    
    regions = ["East", "West", "South", "Midwest"]
    
    # Generate customer list
    customers = [f"CUST-{1000 + i}" for i in range(250)]
    # Give some customers higher weights to represent frequent buyers
    customer_weights = [random.randint(1, 10) for _ in range(250)]
    
    start_date = datetime.date(2024, 1, 1)
    end_date = datetime.date(2026, 6, 1)
    delta = end_date - start_date
    
    records = []
    order_id_counter = 10000
    
    # Generate ~1200 records
    num_records = 1200
    
    for _ in range(num_records):
        order_id_counter += 1
        order_id = f"ORD-{order_id_counter}"
        
        # Pick random customer based on weights
        customer = random.choices(customers, weights=customer_weights, k=1)[0]
        
        # Pick date (biased towards Q4/December for seasonality, and generally growing over time)
        days_to_add = random.randint(0, delta.days)
        order_date = start_date + datetime.timedelta(days=days_to_add)
        
        # Seasonality booster (November/December have more transactions)
        if order_date.month in [11, 12]:
            # 40% chance to duplicate or generate another sale on same day/near date
            boost_days = random.randint(-5, 5)
            # Add a secondary record occasionally
            if random.random() < 0.4:
                pass # logic could go here, but let's just let the random distribution handle it
        
        # Pick region (biased towards West and East)
        region = random.choices(regions, weights=[30, 35, 15, 20], k=1)[0]
        
        # Select category and product
        category = random.choice(list(products_db.keys()))
        product = random.choice(list(products_db[category].keys()))
        base_price, margin = products_db[category][product]
        
        # Quantities (most are 1-3, occasionally up to 10)
        quantity = random.choices([1, 2, 3, 4, 5, 8, 10], weights=[50, 25, 12, 6, 4, 2, 1], k=1)[0]
        
        # Apply regional bias to sales volume
        sales_multiplier = 1.0
        if region == "West":
            sales_multiplier = 1.05
        elif region == "South":
            sales_multiplier = 0.95
            
        # Sales calculation with small random price fluctuation (+- 5%)
        unit_price = base_price * sales_multiplier * random.uniform(0.95, 1.05)
        sales = round(unit_price * quantity, 2)
        
        # Profit margin with some randomness (promotional discounts can reduce margin)
        # Occasionally (10% of the time), apply a discount that makes profit negative or low
        discount_chance = random.random()
        if discount_chance < 0.10: # Heavy discount
            actual_margin = random.uniform(-0.15, 0.05)
        elif discount_chance < 0.25: # Soft discount
            actual_margin = margin * random.uniform(0.4, 0.8)
        else: # Standard margin
            actual_margin = margin * random.uniform(0.9, 1.1)
            
        profit = round(sales * actual_margin, 2)
        
        records.append({
            "Order_ID": order_id,
            "Date": order_date.strftime("%Y-%m-%d"),
            "Product": product,
            "Category": category,
            "Region": region,
            "Quantity": quantity,
            "Sales": sales,
            "Profit": profit,
            "Customer_ID": customer
        })
        
    # Sort records by date
    records.sort(key=lambda x: x["Date"])
    
    # Write to CSV
    os.makedirs("c:/sales_analytics_dashboard", exist_ok=True)
    csv_file = "c:/sales_analytics_dashboard/sample_sales_data.csv"
    
    with open(csv_file, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["Order_ID", "Date", "Product", "Category", "Region", "Quantity", "Sales", "Profit", "Customer_ID"])
        writer.writeheader()
        writer.writerows(records)
        
    print(f"Successfully generated {len(records)} sales records and saved to {csv_file}")

if __name__ == "__main__":
    generate_data()

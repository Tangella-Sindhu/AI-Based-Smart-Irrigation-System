import psycopg

DATABASE_URL = "******localhost:5432/irrigation_db"

conn = psycopg.connect(DATABASE_URL)
cur = conn.cursor()

# find or create a test user
cur.execute("SELECT user_id FROM users LIMIT 1;")
row = cur.fetchone()
if row:
    user_id = row[0]
else:
    cur.execute("INSERT INTO users (name, phone_number, email, password) VALUES (%s,%s,%s,%s) RETURNING user_id;",('Test User','9999999999','test@example.com','testpass'))
    user_id = cur.fetchone()[0]

# Use Tamil Nadu -> Chennai -> Adyar
state_id = 9
# get a district id
cur.execute("SELECT district_id FROM district_master WHERE state_id=%s AND district_name ILIKE %s LIMIT 1;", (state_id, 'Chennai'))
d = cur.fetchone()
if not d:
    raise SystemExit('district not found')
district_id = d[0]
cur.execute("SELECT village_id FROM village_master WHERE district_id=%s AND village_name ILIKE %s LIMIT 1;", (district_id, 'Adyar'))
v = cur.fetchone()
if not v:
    raise SystemExit('village not found')
village_id = v[0]

# insert field
cur.execute("INSERT INTO fields (user_id, field_name, crop_name, area, state_id, district_id, village_id, state, district, village, soil_name, water_source, irrigation_method, status) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING field_id;",
            (user_id, 'Test Field TN', 'Rice', 2.5, state_id, district_id, village_id, 'Tamil Nadu', 'Chennai', 'Adyar', 'Loam', 'Canal', 'Drip', 'Active'))
field_id = cur.fetchone()[0]
conn.commit()
print('Inserted field_id:', field_id)
cur.close()
conn.close()
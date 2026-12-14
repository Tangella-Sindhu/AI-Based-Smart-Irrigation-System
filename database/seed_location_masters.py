import os
import psycopg


# Read the database URL from environment variables.
# Render will provide DATABASE_URL.
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL is missing. Please configure it in the environment."
    )

# Support Render's postgres:// URL format.
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgres://", "postgresql://", 1
    )


def seed_database():
    conn = psycopg.connect(DATABASE_URL)
    cur = conn.cursor()

    try:
        # 1. Create master tables
        cur.execute("""
            CREATE TABLE IF NOT EXISTS state_master (
                state_id SERIAL PRIMARY KEY,
                state_name VARCHAR(100) UNIQUE NOT NULL
            );
        """)

        cur.execute("""
            CREATE TABLE IF NOT EXISTS district_master (
                district_id SERIAL PRIMARY KEY,
                state_id INT NOT NULL REFERENCES state_master(state_id)
                    ON DELETE CASCADE,
                district_name VARCHAR(100) NOT NULL,
                CONSTRAINT uq_state_district
                    UNIQUE (state_id, district_name)
            );
        """)

        cur.execute("""
            CREATE TABLE IF NOT EXISTS village_master (
                village_id SERIAL PRIMARY KEY,
                district_id INT NOT NULL REFERENCES district_master(district_id)
                    ON DELETE CASCADE,
                village_name VARCHAR(100) NOT NULL,
                CONSTRAINT uq_district_village
                    UNIQUE (district_id, village_name)
            );
        """)

        # 2. Update fields table with location foreign keys
        cur.execute("""
            ALTER TABLE fields
            ADD COLUMN IF NOT EXISTS state_id INT
                REFERENCES state_master(state_id),
            ADD COLUMN IF NOT EXISTS district_id INT
                REFERENCES district_master(district_id),
            ADD COLUMN IF NOT EXISTS village_id INT
                REFERENCES village_master(village_id);
        """)

        # 3. Seed States
        states = [
            "Telangana",
            "Andhra Pradesh",
            "Tamil Nadu",
            "Karnataka",
            "Maharashtra",
            "Kerala",
            "Gujarat"
        ]

        state_ids = {}

        for state_name in states:
            cur.execute(
                """
                INSERT INTO state_master (state_name)
                VALUES (%s)
                ON CONFLICT (state_name)
                DO UPDATE SET state_name = EXCLUDED.state_name
                RETURNING state_id;
                """,
                (state_name,)
            )

            state_ids[state_name] = cur.fetchone()[0]

        # 4. Seed Districts and Villages

        # Telangana
        ts_districts = {
            "Adilabad": ["Bela", "Bori", "Jainath", "Mavala", "Tamsi", "Gudihatnoor"],
            "Bhadradri Kothagudem": ["Palwancha", "Borgampad", "Manuguru", "Aswapuram", "Yellandu", "Tekulapally"],
            "Hanamkonda": ["Hanamkonda", "Kazipet", "Hasanparthy", "Inavolu", "Kamareddypally", "Velair"],
            "Hyderabad": ["Gachibowli", "Kondapur", "Madhapur", "Jubilee Hills", "Banjara Hills", "Begumpet", "Khairatabad"],
            "Jagtial": ["Jagtial", "Korutla", "Metpally", "Dharmapuri", "Raikal", "Gollapally"],
            "Jangaon": ["Jangaon", "Ghanpur", "Station Ghanpur", "Palakurthi", "Bachannapet", "Devaruppula"],
            "Jayashankar Bhupalpally": ["Bhupalpally", "Ghanpur", "Kataram", "Mahadevpur", "Regonda", "Tekumatla"],
            "Jogulamba Gadwal": ["Gadwal", "Alampur", "Ieeja", "Itikyal", "Maldakal", "Manopad"],
            "Kamareddy": ["Kamareddy", "Banswada", "Yellareddy", "Jukkal", "Bhiknoor", "Domakonda"],
            "Karimnagar": ["Manakondur", "Kothapally", "Choppadandi", "Gangadhara", "Ramadugu", "Timmapur", "Veenavanka"],
            "Khammam": ["Khammam", "Kalluru", "Wyra", "Penuballi", "Sathupally", "Bonakal", "Tirumalayapalem"],
            "Kumuram Bheem Asifabad": ["Asifabad", "Kagaznagar", "Sirpur", "Rebbena", "Jainoor", "Wankidi"],
            "Mahabubabad": ["Mahabubabad", "Dornakal", "Thorrur", "Maripeda", "Kuravi", "Nellikudur"],
            "Mahabubnagar": ["Mahabubnagar", "Jadcherla", "Nawabpet", "Balanagar", "Bhootpur", "Midjil"],
            "Mancherial": ["Mancherial", "Bellampalle", "Mandamarri", "Chennur", "Luxettipet", "Kyathanpally"],
            "Medak": ["Medak", "Toopran", "Ramayampet", "Narsapur", "Yeldurthy", "Kowdipally"],
            "Medchal-Malkajgiri": ["Medchal", "Malkajgiri", "Kukatpally", "Quthbullapur", "Alwal", "Ghatkesar", "Keesara"],
            "Mulugu": ["Mulugu", "Venkatapur", "Govindaraopet", "Tadvai", "Eturnagaram", "Mangapet"],
            "Nagarkurnool": ["Nagarkurnool", "Achampet", "Kalwakurthy", "Kollapur", "Telkapally", "Bijinapally"],
            "Nalgonda": ["Nalgonda", "Miryalaguda", "Devarakonda", "Naketrekal", "Chityal", "Halia", "Huzurnagar"],
            "Narayanpet": ["Narayanpet", "Makthal", "Kosgi", "Damaragidda", "Utkoor", "Maganoor"],
            "Nirmal": ["Nirmal", "Bhainsa", "Khanapur", "Mudhole", "Dilawarpur", "Soan"],
            "Nizamabad": ["Nizamabad", "Armoor", "Bodhan", "Balkonda", "Dichpally", "Jakranpally", "Varni"],
            "Peddapalli": ["Peddapalli", "Ramagundam", "Manthani", "Sultanabad", "Julapalli", "Odela"],
            "Rajanna Sircilla": ["Sircilla", "Vemulawada", "Chandurthi", "Yellareddypet", "Mustabad", "Gambhiraopet"],
            "Ranga Reddy": ["Shamshabad", "Rajendranagar", "Ibrahimpatnam", "Maheshwaram", "Chevella", "Shadnagar", "Hayathnagar"],
            "Sangareddy": ["Sangareddy", "Patancheru", "Zaheerabad", "Narayankhed", "Sadasivpet", "Kandi"],
            "Siddipet": ["Siddipet", "Gajwel", "Dubbak", "Husnabad", "Mulug", "Cherial"],
            "Suryapet": ["Suryapet", "Kodad", "Huzurnagar", "Tungaturthi", "Garidepally", "Mothkur"],
            "Vikarabad": ["Vikarabad", "Tandur", "Pargi", "Kodal", "Mominpet", "Nawabpet"],
            "Wanaparthy": ["Wanaparthy", "Pebbair", "Pangallu", "Ghanpur", "Kothakota", "Revally"],
            "Warangal": ["Warangal", "Narsampet", "Parkal", "Atmakur", "Geesugonda", "Chennaraopet"],
            "Yadadri Bhuvanagiri": ["Bhongir", "Choutuppal", "Alair", "Yadagirigutta", "Bibinagar", "Pochampally"]
        }

        # Andhra Pradesh
        ap_districts = {
            "Alluri Sitharama Raju": ["Paderu", "Araku Valley", "Chintapalle", "Rampachodavaram", "Maredumilli", "Ananthagiri"],
            "Anakapalli": ["Anakapalli", "Chodavaram", "Yelamanchili", "Narsipatnam", "Kasimkota", "Atchutapuram"],
            "Ananthapuramu": ["Anantapur", "Tadpatri", "Gooty", "Dharmavaram", "Kalyandurg", "Uravakonda", "Rayadurg"],
            "Annamayya": ["Rayachoti", "Rajampet", "Madanapalle", "Railway Koduru", "Valmikipuram", "Pileru"],
            "Bapatla": ["Bapatla", "Chirala", "Addanki", "Parchur", "Repalle", "Vemuru"],
            "Chittoor": ["Chittoor", "Palamaner", "Nagari", "Puthalapattu", "Bangarupalem", "Gudipala"],
            "East Godavari": ["Rajahmundry", "Nidadavole", "Kovvur", "Anaparthy", "Gokavaram", "Korukonda"],
            "Eluru": ["Eluru", "Jangareddigudem", "Nuzvid", "Chintalapudi", "Denduluru", "Kaikaluru"],
            "Guntur": ["Guntur", "Tenali", "Mangalagiri", "Tadikonda", "Ponnur", "Chebrole"],
            "Kakinada": ["Kakinada", "Peddapuram", "Pithapuram", "Tuni", "Samalkota", "Jaggampeta"],
            "Dr. B.R. Ambedkar Konaseema": ["Amalapuram", "Razole", "Kothapeta", "Mummidivaram", "Ravulapalem", "P Gannavaram"],
            "Konaseema": ["Ramachandrapuram", "Mandapeta", "Kapileswarapuram", "Alamuru", "Atreyapuram"],
            "Kurnool": ["Kurnool", "Adoni", "Yemmiganur", "Pattikonda", "Kodumur", "Orvakal"],
            "Nandyal": ["Nandyal", "Dhone", "Allagadda", "Nandikotkur", "Atmakur", "Banaganapalle"],
            "NTR": ["Vijayawada", "Nandigama", "Jaggaiahpet", "Tiruvuru", "Mylavaram", "Kanchikacherla"],
            "Palnadu": ["Narasaraopet", "Sattenapalle", "Gurazala", "Vinukonda", "Macherla", "Piddugurala"],
            "Parvathipuram Manyam": ["Parvathipuram", "Salur", "Palakonda", "Kurupam", "Seethanagaram", "Makkuva"],
            "Prakasam": ["Ongole", "Kandukur", "Giddalur", "Markapur", "Kanigiri", "Podili"],
            "Srikakulam": ["Srikakulam", "Palasa", "Tekkali", "Amadalavalasa", "Narasannapeta", "Ichchapuram"],
            "Sri Potti Sriramulu Nellore": ["Nellore", "Kavali", "Gudur", "Atmakur", "Kovur", "Buchireddypalem"],
            "Sri Sathya Sai": ["Puttaparthi", "Hindupur", "Kadiri", "Penukonda", "Dharmavaram", "Madakasira"],
            "Tirupati": ["Tirupati", "Srikalahasti", "Gudur", "Sullurpeta", "Venkatagiri", "Chandragiri"],
            "Visakhapatnam": ["Visakhapatnam", "Gajuwaka", "Bheemunipatnam", "Pendurthi", "Anandapuram", "Padmanabham"],
            "Vizianagaram": ["Vizianagaram", "Bobbili", "Cheepurupalli", "Gajapathinagaram", "Nellimarla", "Srungavarapukota"],
            "West Godavari": ["Bhimavaram", "Tadepalligudem", "Narsapuram", "Tanuku", "Palakollu", "Achanta"],
            "YSR Kadapa": ["Kadapa", "Proddatur", "Pulivendula", "Jammalamadugu", "Badvel", "Mydukur"]
        }

        def insert_data(state_name, district_data):
            sid = state_ids[state_name]

            for dist_name, villages in district_data.items():
                cur.execute(
                    """
                    INSERT INTO district_master (state_id, district_name)
                    VALUES (%s, %s)
                    ON CONFLICT (state_id, district_name)
                    DO UPDATE SET district_name = EXCLUDED.district_name
                    RETURNING district_id;
                    """,
                    (sid, dist_name)
                )

                did = cur.fetchone()[0]

                for vname in villages:
                    cur.execute(
                        """
                        INSERT INTO village_master (district_id, village_name)
                        VALUES (%s, %s)
                        ON CONFLICT (district_id, village_name)
                        DO NOTHING;
                        """,
                        (did, vname)
                    )

        insert_data("Telangana", ts_districts)
        insert_data("Andhra Pradesh", ap_districts)

        # Additional states (representative village lists, not exhaustive)

        tn_districts = {
            "Chennai": ["T Nagar", "Mylapore", "Velachery", "Adyar", "Tambaram"],
            "Coimbatore": ["Kuniyamuthur", "Perur", "Annur", "Sulur", "Karamadai"],
            "Madurai": ["Thirunagar", "Vilangudi", "Samanabad", "Melur", "Alanganallur"],
            "Tiruchirappalli": ["Srirangam", "Thillai Nagar", "Lalgudi", "Manapparai", "Thuraiyur"],
            "Salem": ["Attur", "Omalur", "Mettur", "Edappadi", "Namakkal"]
        }

        ka_districts = {
            "Bengaluru Urban": ["Yelahanka", "Jayanagar", "Koramangala", "Whitefield", "Banaswadi"],
            "Mysuru": ["Nanjangud", "Hunsur", "Periyapatna", "H.D. Kote", "K.R. Nagar"],
            "Mangalore": ["Puttur", "Sullia", "Belthangady", "Moodabidri", "Karkala"],
            "Hubballi-Dharwad": ["Hubballi", "Dharwad", "Hubli Rural", "Kalghatgi", "Kundgol"],
            "Belagavi": ["Gokak", "Ramdurg", "Chikkodi", "Khanapur", "Athani"]
        }

        mh_districts = {
            "Mumbai": ["Colaba", "Marine Lines", "Andheri", "Bandra", "Dadar"],
            "Pune": ["Hinjewadi", "Khadakwasla", "Pimpri", "Chakan", "Shivajinagar"],
            "Nagpur": ["Sindi", "Bramhapuri", "Kalmeshwar", "Hingna", "Umred"],
            "Nashik": ["Deolali", "Trimbak", "Surgana", "Igatpuri", "Niphad"],
            "Thane": ["Kalyan", "Dombivli", "Ulhasnagar", "Bhiwandi", "Vasai"]
        }

        kl_districts = {
            "Thiruvananthapuram": ["Veli", "Kazhakkoottam", "Neyyattinkara", "Nedumangad", "Attingal"],
            "Ernakulam": ["Kochi", "Perumbavoor", "Aluva", "Muvattupuzha", "Kothamangalam"],
            "Kozhikode": ["Vatakara", "Thamarassery", "Koduvally", "Balussery", "Kunnamangalam"],
            "Thrissur": ["Chalakkudy", "Guruvayur", "Kunnamkulam", "Kodungallur", "Thrissur Town"],
            "Kannur": ["Thalassery", "Iritty", "Taliparamba", "Payyanur", "Kannur Town"]
        }

        gj_districts = {
            "Ahmedabad": ["Gandhinagar", "Sanand", "Dascroi", "Viramgam", "Bavla"],
            "Surat": ["Olpad", "Choryasi", "Kamrej", "Palsana", "Chorwad"],
            "Vadodara": ["Padra", "Karjan", "Savli", "Waghodia", "Anand"],
            "Rajkot": ["Morbi", "Jetpur", "Kotda Sangani", "Upleta", "Dwarka"],
            "Bhavnagar": ["Palitana", "Sihor", "Talaja", "Gariadhar", "Gondal"]
        }

        # Insert additional states
        insert_data("Tamil Nadu", tn_districts)
        insert_data("Karnataka", ka_districts)
        insert_data("Maharashtra", mh_districts)
        insert_data("Kerala", kl_districts)
        insert_data("Gujarat", gj_districts)

        # 5. Update existing fields with location foreign keys
        cur.execute(
            "SELECT field_id, state, district, village FROM fields;"
        )

        fields = cur.fetchall()

        for fid, st, dt, vl in fields:
            st_clean = st.strip() if st else ""
            dt_clean = dt.strip() if dt else ""
            vl_clean = vl.strip() if vl else ""

            # Find state_id
            cur.execute(
                "SELECT state_id FROM state_master WHERE state_name ILIKE %s",
                (st_clean,)
            )

            st_row = cur.fetchone()
            sid = st_row[0] if st_row else state_ids["Telangana"]

            # Find district_id
            cur.execute(
                """
                SELECT district_id
                FROM district_master
                WHERE state_id = %s AND district_name ILIKE %s
                """,
                (sid, dt_clean)
            )

            dt_row = cur.fetchone()
            did = dt_row[0] if dt_row else None

            if not did:
                cur.execute(
                    """
                    SELECT district_id
                    FROM district_master
                    WHERE state_id = %s
                    LIMIT 1
                    """,
                    (sid,)
                )

                district_row = cur.fetchone()
                did = district_row[0] if district_row else None

            # Find village_id
            vid = None

            if did:
                cur.execute(
                    """
                    SELECT village_id
                    FROM village_master
                    WHERE district_id = %s AND village_name ILIKE %s
                    """,
                    (did, vl_clean)
                )

                vl_row = cur.fetchone()
                vid = vl_row[0] if vl_row else None

                if not vid:
                    cur.execute(
                        """
                        SELECT village_id
                        FROM village_master
                        WHERE district_id = %s
                        LIMIT 1
                        """,
                        (did,)
                    )

                    village_row = cur.fetchone()
                    vid = village_row[0] if village_row else None

            cur.execute(
                """
                UPDATE fields
                SET state_id = %s,
                    district_id = %s,
                    village_id = %s
                WHERE field_id = %s;
                """,
                (sid, did, vid, fid)
            )

        conn.commit()
        print("Database seeding completed successfully.")

    except Exception:
        conn.rollback()
        raise

    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    seed_database()
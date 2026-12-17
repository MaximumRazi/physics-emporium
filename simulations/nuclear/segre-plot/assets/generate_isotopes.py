import json
import csv
import urllib.request
import io

# --- CONFIGURATION ---
# We use a reliable GitHub mirror of NuDat/IAEA data suitable for teaching.
# This dataset includes Z, A, Half-life, and Decay Modes.
DATA_URL = "https://raw.githubusercontent.com/adamsmith/isotopes/master/data/isotopes.csv"
OUTPUT_FILE = "isotopes.js"

def get_decay_class(decay_mode, is_stable):
    """
    Maps complex decay strings to AQA-friendly CSS classes.
    """
    if is_stable:
        return 'stable'

    if not decay_mode:
        return 'unstable-other'

    mode = decay_mode.lower()

    # Priority mapping for teaching (Dominant modes)
    if 'b-' in mode:
        return 'unstable-beta-minus' # Neutron rich (Blue)
    if 'b+' in mode or 'ec' in mode:
        return 'unstable-beta-plus'  # Proton rich (Red)
    if 'a' in mode or 'alpha' in mode:
        return 'unstable-alpha'      # Heavy (Yellow)
    if 'sf' in mode:
        return 'unstable-fission'    # Spontaneous Fission
    
    return 'unstable-other'

def format_halflife(hl_text):
    """
    Clean up half-life strings. 
    (The raw data sometimes has uncertainties like '1.2(3) s' -> we keep it simple)
    """
    if not hl_text or hl_text == 'nan':
        return 'Unknown'
    return hl_text

def generate():
    print(f"Fetching data from {DATA_URL}...")
    
    try:
        response = urllib.request.urlopen(DATA_URL)
        raw_data = response.read().decode('utf-8')
        reader = csv.DictReader(io.StringIO(raw_data))
        
        isotopes = []
        
        print("Parsing nuclides...")
        for row in reader:
            try:
                # 1. Parse Identifiers
                z = int(row['atomic_number'])
                a = int(row['mass_number'])
                symbol = row['symbol']
                
                # Skip things that aren't atoms (neutrons, etc)
                if z < 1: continue

                # 2. Parse Physics Props
                # The dataset uses a string 'True'/'False' for stability
                is_stable = (row.get('is_stable', 'false') == 'True')
                decay_mode = row.get('decay_modes', '')
                half_life = row.get('half_life', '')

                # 3. Build the object
                # AQA Format: Y-axis is Neutrons (N), X-axis is Protons (Z)
                n = a - z

                iso = {
                    'z': z,
                    'n': n,
                    'symbol': symbol,
                    'a': a,
                    'type': get_decay_class(decay_mode, is_stable),
                    'halfLife': 'Stable' if is_stable else format_halflife(half_life),
                    'info': f"{symbol}-{a}" 
                }
                
                isotopes.append(iso)
                
            except (ValueError, KeyError):
                continue

        # 4. Write to file
        js_content = f"const isotopeData = {json.dumps(isotopes, indent=0)};"
        
        with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
            f.write(js_content)
            
        print(f"Success! Generated {OUTPUT_FILE} containing {len(isotopes)} nuclides.")
        print("Drop this file into your Emporium folder.")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    generate()
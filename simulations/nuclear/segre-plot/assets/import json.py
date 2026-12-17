import json
import urllib.request
import csv
import io

# ---------------------------------------------------------
# CONFIGURATION
# ---------------------------------------------------------
OUTPUT_FILENAME = "isotopes.js"

# We will use a reliable raw CSV mirror of the IAEA/NuDat data 
# suitable for educational parsing (contains Z, Symbol, A, Half-life, Decay Modes)
DATA_URL = "https://raw.githubusercontent.com/adamsmith/isotopes/master/data/isotopes.csv"

def parse_half_life(text):
    """
    Simple helper to clean up half-life text for display.
    """
    if not text or text.lower() == 'stable':
        return 'Stable'
    return text

def determine_type(decay_mode, is_stable):
    """
    Maps decay modes to our CSS classes for the chart colors.
    AQA Convention roughly:
    - Stable: Black
    - Beta Minus (neutron rich): Blue
    - Beta Plus/EC (proton rich): Red
    - Alpha (heavy): Yellow/Other
    """
    if is_stable:
        return 'stable'
    
    if not decay_mode:
        return 'unstable-unknown'
        
    mode = decay_mode.lower()
    
    if 'b-' in mode:
        return 'unstable-beta-minus'
    if 'b+' in mode or 'ec' in mode:
        return 'unstable-beta-plus'
    if 'a' in mode or 'alpha' in mode:
        return 'unstable-alpha' # You might want to add a yellow class for this
    
    return 'unstable-other'

# ---------------------------------------------------------
# MAIN SCRIPT
# ---------------------------------------------------------
print(f"Downloading isotope data from {DATA_URL}...")

try:
    response = urllib.request.urlopen(DATA_URL)
    data = response.read().decode('utf-8')
    csv_reader = csv.DictReader(io.StringIO(data))
    
    isotopes_list = []
    
    print("Processing data...")
    
    for row in csv_reader:
        try:
            # Parse basic integers
            z = int(row.get('atomic_number', 0))
            a = int(row.get('mass_number', 0))
            symbol = row.get('symbol', '')
            
            # Skip invalid entries
            if z == 0 or a == 0:
                continue
                
            # Calculate Neutrons (N) for the Y-axis
            n = a - z
            
            # Determine stability and decay info
            is_stable = row.get('is_stable', 'false').lower() == 'true'
            decay_mode = row.get('decay_modes', '')
            half_life = row.get('half_life', '')
            
            # Create the data object for our JS file
            iso_obj = {
                "z": z,
                "n": n,
                "symbol": symbol,
                "a": a,
                "type": determine_type(decay_mode, is_stable),
                "halfLife": parse_half_life(half_life if not is_stable else "Stable"),
                "info": f"{symbol}-{a}" # Simplified info for the massive dataset
            }
            
            isotopes_list.append(iso_obj)
            
        except ValueError:
            continue

    # ---------------------------------------------------------
    # WRITE TO FILE
    # ---------------------------------------------------------
    js_content = f"const isotopeData = {json.dumps(isotopes_list, indent=0)};"
    
    with open(OUTPUT_FILENAME, "w", encoding='utf-8') as f:
        f.write(js_content)
        
    print(f"Success! Generated {OUTPUT_FILENAME} with {len(isotopes_list)} isotopes.")
    print("Place this file in your website folder.")

except Exception as e:
    print(f"Error: {e}")
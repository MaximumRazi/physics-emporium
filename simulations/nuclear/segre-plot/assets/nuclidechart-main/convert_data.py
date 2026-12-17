import pandas as pd
import json
import re

# 1. Load the CSV
df = pd.read_csv('data.csv', sep=';')

# 2. Helper function to extract element symbol (e.g., "14C" -> "C")
def get_symbol(nuclide_str):
    match = re.search(r'([A-Za-z]+)', nuclide_str)
    return match.group(1) if match else nuclide_str

# 3. Helper function to map decay modes to CSS colors
def get_type(row):
    mode = str(row['Decay mode'])
    
    if mode == 'stable':
        return 'stable'
    
    # Priority checks for coloring
    if 'b-' in mode: return 'unstable-beta-minus'  # Blue
    if 'b+' in mode: return 'unstable-beta-plus'   # Red
    if 'EC' in mode: return 'unstable-beta-plus'   # Red (Electron Capture is also proton-rich)
    if 'a' in mode:  return 'unstable-alpha'       # Yellow (Alpha)
    if 'SF' in mode: return 'unstable-fission'     # Green/Purple (Fission)
    if 'n' in mode:  return 'unstable-other'       # Neutron emission
    if 'p' in mode:  return 'unstable-other'       # Proton emission
    
    return 'unstable-other'

# 4. Helper for half-life display
def get_halflife(row):
    val = str(row['Half life'])
    return "Stable" if val == 'stable' else val

# 5. Build the list
isotopes = []

print("Converting data...")

for index, row in df.iterrows():
    # AQA Axis Convention: N is y-axis, Z is x-axis
    # We don't need to calculate N, this CSV already has it!
    z = int(row['Z'])
    n = int(row['N'])
    
    # Skip pure neutrons if you only want atoms (Z >= 1)
    if z < 1: continue 

    iso = {
        "z": z,
        "n": n,
        "symbol": get_symbol(row['Nuclide']),
        "a": z + n,
        "type": get_type(row),
        "halfLife": get_halflife(row),
        "info": row['Nuclide'] # e.g. "14C"
    }
    isotopes.append(iso)

# 6. Save to isotopes.js
js_content = f"const isotopeData = {json.dumps(isotopes, indent=0)};"

with open('isotopes.js', 'w', encoding='utf-8') as f:
    f.write(js_content)

print(f"Done! Created isotopes.js with {len(isotopes)} nuclides.")
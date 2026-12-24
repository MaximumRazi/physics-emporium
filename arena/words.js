const adjectives='Quantum Relativistic Entropic Parabolic Magnetic Harmonic Supersonic Ballistic Centrifugal Thermodynamic Eldritch Arcane Spectral Cursed Forbidden Haunted Infernal Alchemical Ethereal Esoteric Rum Baleful Woeful Mirthless Unseemly Abstruse Unwholesome Inscrutable Uncanny Wayward Dastardly Nefarious Scurrilous Villainous Diabolical Treacherous Malevolent Unscrupulous Duplicitous Reprehensible Befuddled Bamboozled Flummoxed Discombobulated Cantankerous Preposterous Perplexed Perturbed Disgruntled Bewildered'.split(' ');
const nouns='Axolotl Platypus Pangolin Tardigrade Wombat Potoo Blobfish Capybara Cassowary Kakapo Orrery Oscilloscope Cyclotron Metronome Capacitor Solenoid Pendulum Gyroscope Magnetron Spectrometer Pulsar Quasar Nebula Supernova Comet Asteroid Photon Neutrino Singularity Graviton Poltergeist Golem Goblin Wraith Alchemist Necromancer Gargoyle Gremlin Kraken Basilisk Teapot Toaster Biscuit Turnip Cheese Aubergine Kettle Sock Sausage Spatula'.split(' ');
function drawCompany(size=30){
 const a=shuffle([...adjectives]),b=shuffle([...nouns]);
 return a.slice(0,size).map((word,i)=>word+' '+b[i])
}

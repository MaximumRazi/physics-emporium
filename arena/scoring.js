// Normalised elapsed seconds: full marks for the first ten, then one per second (rounded up after ten).
function scoreFor(ms,mult=1){if(ms>=60000*mult)return 0;return Math.max(0,100-Math.max(0,Math.ceil(ms/mult/1000)-10))}
function netPoints(base,wrong,penalty=15){return Math.max(0,base-Math.max(0,wrong)*penalty)}

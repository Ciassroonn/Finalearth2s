const fs = require('fs');
const { createCanvas } = require('canvas');

const w = 800, h = 600;
const canvas = createCanvas(w, h);
const ctx = canvas.getContext("2d");

ctx.fillStyle = "#090514";
ctx.fillRect(0, 0, w, h);

// Generate pixelated clouds
const cx = w/2, cy = h/2;

function drawBlob(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI*2);
    ctx.fill();
}

// We can just use an imageData approach with noise to make it look pixelated
const imgData = ctx.getImageData(0, 0, w, h);
const data = imgData.data;

// Noise function
function noise(x, y) {
    return Math.sin(x*0.0123 + Math.cos(y*0.0234)*2) * 
           Math.cos(y*0.0145 + Math.sin(x*0.0211)*2);
}

for(let y=0; y<h; y+=3) {
    for(let x=0; x<w; x+=3) {
        let dx = x - cx;
        let dy = y - cy;
        
        // Rotate 20 degrees
        let angle = -0.2;
        let rx = dx * Math.cos(angle) - dy * Math.sin(angle);
        let ry = dx * Math.sin(angle) + dy * Math.cos(angle);
        
        // Elliptical distance
        let dist = Math.sqrt(rx*rx*0.4 + ry*ry*3.5);
        
        // Base galaxy shape
        let n = noise(rx*1.5, ry*1.5);
        let n2 = noise(rx*3, ry*3);
        
        let density = Math.max(0, 1 - dist/250) + n*0.3 + n2*0.1;
        
        // Dust lanes
        let dust = Math.sin(rx*0.02) * Math.cos(ry*0.05 + rx*0.01);
        if (ry > -20 && ry < 20 && dust > 0.1 && dist < 200) {
            density -= dust * 0.8;
        }
        if (ry > 30 && ry < 70 && dust < -0.1 && dist < 180) {
            density -= Math.abs(dust) * 0.5;
        }
        
        if (density > 0.2) {
            let r = 9, g = 5, b = 20; // bg
            
            if (density > 0.9) {
                r = 230; g = 180; b = 230;
            } else if (density > 0.6) {
                r = 160; g = 80; b = 170;
            } else if (density > 0.35) {
                r = 90; g = 40; b = 110;
            } else {
                r = 40; g = 20; b = 60;
            }
            
            // Randomize slightly for pixel effect
            if (Math.random() < 0.2) {
                r *= 0.9; g *= 0.9; b *= 0.9;
            }
            
            for(let py=0; py<3; py++) {
                for(let px=0; px<3; px++) {
                    if (x+px >= w || y+py >= h) continue;
                    let idx = ((y+py)*w + (x+px))*4;
                    data[idx] = r;
                    data[idx+1] = g;
                    data[idx+2] = b;
                }
            }
        }
    }
}
ctx.putImageData(imgData, 0, 0);

// Stars
for(let i=0; i<300; i++) {
    let sx = Math.random()*w;
    let sy = Math.random()*h;
    
    let type = Math.random();
    if (type < 0.5) ctx.fillStyle = "#ffffff";
    else if (type < 0.7) ctx.fillStyle = "#ffaaee";
    else if (type < 0.9) ctx.fillStyle = "#aaddff";
    else ctx.fillStyle = "#ffeeaa";
    
    let sz = Math.random() < 0.1 ? 3 : 1.5;
    ctx.fillRect(Math.floor(sx/1.5)*1.5, Math.floor(sy/1.5)*1.5, sz, sz);
}

// Draw big stars
function drawCross(x, y, r, g, b, size) {
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x-size, y-1.5, size*2, 3);
    ctx.fillRect(x-1.5, y-size, 3, size*2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x-1.5, y-1.5, 3, 3);
}

drawCross(cx, cy, 255, 200, 255, 18);
drawCross(cx - 150, cy + 80, 150, 200, 255, 12);
drawCross(cx - 120, cy - 120, 255, 150, 200, 9);
drawCross(cx + 180, cy - 140, 255, 150, 200, 8);

const out = fs.createWriteStream('test_galaxy.png');
const stream = canvas.createPNGStream();
stream.pipe(out);

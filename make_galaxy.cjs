const fs = require('fs');
const { createCanvas } = require('canvas');

const w = 800, h = 600;
const canvas = createCanvas(w, h);
const ctx = canvas.getContext("2d");

ctx.fillStyle = "#0b0716";
ctx.fillRect(0, 0, w, h);

const imgData = ctx.getImageData(0, 0, w, h);
const data = imgData.data;

const cx = w/2, cy = h/2;
const cosA = Math.cos(-0.15);
const sinA = Math.sin(-0.15);

function noise(x, y) {
    return Math.sin(x*0.0123 + Math.cos(y*0.0234)*2) * 
           Math.cos(y*0.0145 + Math.sin(x*0.0211)*2);
}

const scale = 3;
for(let y = 0; y < h; y += scale) {
    for(let x = 0; x < w; x += scale) {
        let dx = x - cx;
        let dy = y - cy;
        
        let rx = dx * cosA - dy * sinA;
        let ry = dx * sinA + dy * cosA;
        
        let dist = Math.sqrt(rx*rx*0.2 + ry*ry*3.0);
        
        let n = noise(rx*1.5, ry*1.5);
        let n2 = noise(rx*3.5, ry*3.5);
        
        let density = Math.max(0, 1 - dist/260) + n*0.35 + n2*0.15;
        
        let dust = Math.sin(rx*0.025) * Math.cos(ry*0.06 + rx*0.015);
        if (ry > -25 && ry < 25 && dust > 0.05 && dist < 220) {
            density -= dust * 0.9;
        }
        if (ry > 35 && ry < 75 && dust < -0.05 && dist < 180) {
            density -= Math.abs(dust) * 0.7;
        }
        if (ry > -70 && ry < -35 && dust > 0.15 && dist < 180) {
            density -= dust * 0.6;
        }

        if (density > 0.15) {
            let r, g, b; 
            
            if (density > 0.88) {
                r = 243; g = 166; b = 223; // Highlight
            } else if (density > 0.72) {
                r = 205; g = 118; b = 190; // Core
            } else if (density > 0.55) {
                r = 157; g = 81; b = 155; // Inner 2
            } else if (density > 0.38) {
                r = 106; g = 51; b = 120; // Inner 1
            } else if (density > 0.22) {
                r = 67; g = 36; b = 92; // Mid
            } else {
                r = 32; g = 21; b = 56; // Outer
            }
            
            if (Math.random() < 0.15) {
                r = (r * 0.9)|0; 
                g = (g * 0.9)|0; 
                b = (b * 0.9)|0;
            }
            
            for(let py = 0; py < scale; py++) {
                for(let px = 0; px < scale; px++) {
                    if (x+px >= w || y+py >= h) continue;
                    let idx = ((y+py)*w + (x+px))*4;
                    data[idx] = r;
                    data[idx+1] = g;
                    data[idx+2] = b;
                    data[idx+3] = 255;
                }
            }
        }
    }
}
ctx.putImageData(imgData, 0, 0);

// Stars
for (let i = 0; i < 350; i++) {
    let sx = Math.random() * w;
    let sy = Math.random() * h;
    let stype = Math.random();
    if (stype < 0.4) ctx.fillStyle = "#ffffff";
    else if (stype < 0.7) ctx.fillStyle = "#ffaaee";
    else if (stype < 0.85) ctx.fillStyle = "#aaddff";
    else ctx.fillStyle = "#ffeeaa";
    let sz = Math.random() < 0.15 ? 2 : 1;
    ctx.fillRect(Math.floor(sx/scale)*scale, Math.floor(sy/scale)*scale, sz, sz);
}

// Big cross stars
function drawCross(x, y, rStr, size) {
    ctx.fillStyle = rStr;
    ctx.fillRect(x - size, y - 1, size * 2, 2);
    ctx.fillRect(x - 1, y - size, 2, size * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 2, y - 2, 4, 4);
}

// Center star
ctx.fillStyle = "rgba(255, 200, 255, 0.4)";
ctx.fillRect(cx - 40, cy - 1.5, 80, 3);
ctx.fillRect(cx - 1.5, cy - 40, 3, 80);

drawCross(cx, cy, "rgba(255, 200, 255, 0.8)", 22);
drawCross(cx - 200, cy + 120, "rgba(150, 200, 255, 0.8)", 14);
drawCross(cx - 160, cy - 160, "rgba(255, 150, 200, 0.8)", 11);
drawCross(cx + 240, cy - 180, "rgba(255, 150, 200, 0.8)", 10);

const out = fs.createWriteStream('test_galaxy.png');
const stream = canvas.createPNGStream();
stream.pipe(out);

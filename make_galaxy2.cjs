const fs = require('fs');
const { createCanvas } = require('canvas');

const w = 800, h = 1000;
const canvas = createCanvas(w, h);
const ctx = canvas.getContext("2d");

// Base background (very dark navy/black)
ctx.fillStyle = "#04050a";
ctx.fillRect(0, 0, w, h);

const imgData = ctx.getImageData(0, 0, w, h);
const data = imgData.data;

const cx = w/2, cy = h/2;
// Angle of tilt (down and to the right)
const angle = Math.PI / 5; 
const cosA = Math.cos(angle);
const sinA = Math.sin(angle);

function noise(x, y) {
    return Math.sin(x*0.01 + Math.cos(y*0.02)*2) * 
           Math.cos(y*0.015 + Math.sin(x*0.02)*2);
}

const scale = 3;
for(let y = 0; y < h; y += scale) {
    for(let x = 0; x < w; x += scale) {
        let dx = x - cx;
        let dy = y - cy;
        
        let rx = dx * cosA - dy * sinA;
        let ry = dx * sinA + dy * cosA;
        
        let dist = Math.sqrt(rx*rx*0.1 + ry*ry*1.8);
        
        let n = noise(rx*1.2, ry*1.2);
        let n2 = noise(rx*3, ry*3);
        
        let density = Math.max(0, 1 - dist/350) + n*0.2 + n2*0.1;
        
        // Concentric rings / dust lanes
        let ringDist = Math.sqrt(rx*rx*0.15 + ry*ry*2.5);
        let band = Math.sin(ringDist * 0.05 + n * 2);
        
        // Add dust lane cutouts
        if (band < -0.2 && dist < 300 && dist > 50) {
            density -= Math.abs(band) * 0.5;
        }
        
        // Spiral arm twist effect
        let theta = Math.atan2(ry, rx) + dist * 0.005;
        let spiral = Math.sin(theta * 2);
        density += spiral * 0.1;

        if (density > 0.1) {
            let r, g, b; 
            
            if (density > 0.95) {
                r = 235; g = 210; b = 176; // Core Cream
            } else if (density > 0.8) {
                r = 214; g = 137; b = 54; // Gold
            } else if (density > 0.6) {
                r = 167; g = 90; b = 32; // Orange
            } else if (density > 0.45) {
                r = 82; g = 43; b = 49; // Brown/Purple
            } else if (density > 0.3) {
                r = 54; g = 33; b = 48; // Dark Purple
            } else if (density > 0.15) {
                r = 18; g = 34; b = 64; // Blue Halo
            } else {
                r = 10; g = 15; b = 30; // Fade to bg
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
                    // Blend with existing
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

// Stars scattered (mostly orange/gold)
for (let i = 0; i < 800; i++) {
    let sx = Math.random() * w;
    let sy = Math.random() * h;
    let stype = Math.random();
    if (stype < 0.6) ctx.fillStyle = "#ffcc88";
    else if (stype < 0.8) ctx.fillStyle = "#ffaa55";
    else if (stype < 0.9) ctx.fillStyle = "#ffffff";
    else ctx.fillStyle = "#88ccff";
    let sz = Math.random() < 0.05 ? 3 : (Math.random() < 0.2 ? 2 : 1.5);
    ctx.fillRect(Math.floor(sx/scale)*scale, Math.floor(sy/scale)*scale, sz, sz);
}

const out = fs.createWriteStream('test_galaxy2.png');
const stream = canvas.createPNGStream();
stream.pipe(out);

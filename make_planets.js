function parsePixelArt(art, colorMap, width, height) {
    var canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    var ctx = canvas.getContext("2d");
    for (var y = 0; y < height; y++) {
        var row = art[y];
        for (var x = 0; x < width; x++) {
            var char = row[x];
            if (char !== '.' && char !== '0') {
                ctx.fillStyle = colorMap[char];
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }
    return canvas;
}

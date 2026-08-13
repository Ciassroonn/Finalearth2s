import fs from 'fs';
import path from 'path';

export function buildStandaloneHtml() {
  const mimeTypes = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    mp3: 'audio/mpeg',
    ogg: 'audio/ogg',
    json: 'application/json',
    txt: 'text/plain',
    fnt: 'text/plain',
    glsl: 'text/plain',
    js: 'application/javascript',
    css: 'text/css'
  };

  const filesToEmbed = [
    'sprites.json',
    'sprites.png',
    'buildinginfo.json',
    'buildingUpgradesInfo.json',
    'buildingCategoriesInfo.json',
    'decorationsInfo.json',
    'buildableWorldResourcesInfo.json',
    'cityUpgradesInfo.json',
    'policiesInfo.json',
    'stories.json',
    'citizenNames.txt',
    'shader.glsl',
    'fonts/standard.fnt',
    'fonts/standard.png',
    'fonts/standard10.fnt',
    'fonts/standard10_0.png',
    'fonts/standard15.fnt',
    'fonts/standard15_0.png',
    'fonts/standard16.fnt',
    'fonts/standard16_0.png',
    'fonts/standard18.fnt',
    'fonts/standard18_source-export.png',
    'audio/BTFE_BuildingBuild.mp3',
    'audio/BTFE_BuildingClick.mp3',
    'audio/BTFE_BuildingUpgrade.mp3',
    'audio/BTFE_Button.mp3',
    'audio/BTFE_ButtonFail.mp3',
    'js/pathfinder.js'
  ];

  if (fs.existsSync('stories')) {
    const stories = fs.readdirSync('stories');
    for (const s of stories) {
      if (s.endsWith('.json')) {
        filesToEmbed.push('stories/' + s);
      }
    }
  }

  const vfs = {};

  for (const relPath of filesToEmbed) {
    if (fs.existsSync(relPath)) {
      const ext = path.extname(relPath).replace('.', '').toLowerCase();
      const mime = mimeTypes[ext] || 'application/octet-stream';
      const buf = fs.readFileSync(relPath);
      const dataUri = `data:${mime};base64,${buf.toString('base64')}`;
      
      // Store under normalized key and variants (with leading slash or query params)
      vfs[relPath] = dataUri;
      vfs['./' + relPath] = dataUri;
      vfs['/' + relPath] = dataUri;
    }
  }

  const css = fs.readFileSync('style.css', 'utf8');
  const jsFunctions = fs.readFileSync('js/js_functions.js', 'utf8');
  const pixiMin = fs.readFileSync('js/pixi.min.js', 'utf8');
  const pixiSound = fs.readFileSync('js/pixi-sound.js', 'utf8');
  const gameJs = fs.readFileSync('js/game_js.js', 'utf8');

  const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8"/>
    <title>The Final Earth 2 - Standalone Offline Edition</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
    <style>
${css}
    </style>
    <script>
      // Embedded Virtual Filesystem Interceptor for Offline Play
      window.__VFS__ = ${JSON.stringify(vfs)};

      (function() {
        function resolveVFS(url) {
          if (!url || typeof url !== 'string') return url;
          if (url.startsWith('data:') || url.startsWith('blob:')) return url;
          
          var cleanUrl = url.split('?')[0].replace(/^\\.?\\//, '');
          if (window.__VFS__[cleanUrl]) return window.__VFS__[cleanUrl];
          if (window.__VFS__['/' + cleanUrl]) return window.__VFS__['/' + cleanUrl];
          if (window.__VFS__['./' + cleanUrl]) return window.__VFS__['./' + cleanUrl];
          return url;
        }

        // Hook XHR
        var origOpen = XMLHttpRequest.prototype.open;
        var origSend = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.open = function(method, url, async, user, password) {
          this._vfsUrl = url;
          var mapped = resolveVFS(url);
          return origOpen.call(this, method, mapped, async, user, password);
        };

        // Hook Fetch
        var origFetch = window.fetch;
        if (origFetch) {
          window.fetch = function(input, init) {
            if (typeof input === 'string') {
              input = resolveVFS(input);
            } else if (input && input.url) {
              var mapped = resolveVFS(input.url);
              input = new Request(mapped, input);
            }
            return origFetch.call(this, input, init);
          };
        }

        // Hook Image.src
        var imgDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
        if (imgDesc && imgDesc.set) {
          Object.defineProperty(HTMLImageElement.prototype, 'src', {
            set: function(val) {
              var mapped = resolveVFS(val);
              imgDesc.set.call(this, mapped);
            },
            get: function() {
              return imgDesc.get.call(this);
            },
            configurable: true
          });
        }
      })();
    </script>
</head>
<body>
    <input type="file" id="importFile" style="opacity:0;position:absolute;left:-9990px;top:0px;" />
    
    <script>
${jsFunctions}
    </script>
    <script>
${pixiMin}
    </script>
    <script>
${pixiSound}
    </script>
    <script>
      // Additional sound URL resolver fallback for PIXI Sound
      if (window.PIXI && PIXI.sound && PIXI.sound.Sound) {
        var origSoundFrom = PIXI.sound.Sound.from;
        PIXI.sound.Sound.from = function(options) {
          if (options && typeof options.url === 'string') {
            var raw = options.url.replace('.{ogg,mp3}', '.mp3').replace('.{mp3,ogg}', '.mp3');
            if (window.__VFS__[raw]) {
              options.url = window.__VFS__[raw];
            }
          }
          return origSoundFrom.apply(this, arguments);
        };
      }
    </script>
    <script>
${gameJs}
    </script>
</body>
</html>`;

  return standaloneHtml;
}

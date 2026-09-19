/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "index.html",
    "revision": "03fbe01b31ac3068ffa7ffef322aca8a"
  }, {
    "url": "assets/workbox-window.prod.es5-BBnX5xw4.js",
    "revision": null
  }, {
    "url": "assets/web-D8-f7_Kl.js",
    "revision": null
  }, {
    "url": "assets/web-CElLyamp.js",
    "revision": null
  }, {
    "url": "assets/index-Cr-3Ap7Z.js",
    "revision": null
  }, {
    "url": "assets/index-Cn2GZepV.css",
    "revision": null
  }, {
    "url": "fifth.txt",
    "revision": "6f1bc9c76b9d8b1f67fa5a54cc3fbadf"
  }, {
    "url": "first.txt",
    "revision": "5e673baeea3c4b2455f08e4991ecf3cc"
  }, {
    "url": "fourth.txt",
    "revision": "4d33f795cb654db36b7af782837c2d30"
  }, {
    "url": "icon-192.png",
    "revision": "b32a24a56e5a0d54ea1fcac22813d400"
  }, {
    "url": "icon-512.png",
    "revision": "a15a526ad8b6a94accb41f99e6d638ee"
  }, {
    "url": "icon2-pwa-192.png",
    "revision": "b32a24a56e5a0d54ea1fcac22813d400"
  }, {
    "url": "icon2-pwa.png",
    "revision": "a15a526ad8b6a94accb41f99e6d638ee"
  }, {
    "url": "icon2.png",
    "revision": "a02ed7b478ae1cd6246554b5494a99b2"
  }, {
    "url": "ishbili1.txt",
    "revision": "274316881d03f8ab19939ddb4774db1b"
  }, {
    "url": "ishbili2.txt",
    "revision": "eef7d13b1e92c859dfe73f13400588f1"
  }, {
    "url": "ishbili3.txt",
    "revision": "8d10bdf1eb75f9154d79febcb4a5f149"
  }, {
    "url": "ishbili4.txt",
    "revision": "7aca627c1be56c6a1dd3c9fcdb1fef22"
  }, {
    "url": "ishbili5.txt",
    "revision": "8378922c679a16adba9b80fdf304169e"
  }, {
    "url": "one.txt",
    "revision": "bb1a81f56184110c8bbc7eddf771dcd1"
  }, {
    "url": "second.txt",
    "revision": "af39288d31387efea4fcccc950ad5ea3"
  }, {
    "url": "sixth.txt",
    "revision": "ab72777c6683a66b87480d5710925889"
  }, {
    "url": "third.txt",
    "revision": "64e66052989ff2e2ed5aa8c9a743d5dc"
  }, {
    "url": "three.txt",
    "revision": "e09fff153c07b2b2bd25e6701160dce2"
  }, {
    "url": "two.txt",
    "revision": "ec3297b7159baa6cc9dcea714428e84e"
  }, {
    "url": "zawaid1.txt",
    "revision": "48dcdbcb772f04144f180c9f24127150"
  }, {
    "url": "zawaid2.txt",
    "revision": "5397158910246eab6e89e92516f39099"
  }, {
    "url": "zawaid3.txt",
    "revision": "6f1e0386dca9dee19b2e25431fd69fde"
  }, {
    "url": "zawaid4.txt",
    "revision": "79c51e5e04612e833ab60854dbeb1265"
  }, {
    "url": "zawaid5.txt",
    "revision": "7fcf7de4ebe35c739c9e9fb7fea36aad"
  }, {
    "url": "zawaid6.txt",
    "revision": "8bbf38d716507fe7d5cc1f289e9cd9bb"
  }, {
    "url": "manifest.webmanifest",
    "revision": "51298cf70a63dba500d9583980085fe8"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));

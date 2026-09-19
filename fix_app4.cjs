const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

const regex = /(<span>سجل الحفظ الشامل<\/span>[\s\S]*?)(?:<\/div>\s*<\/div>\s*<\/motion.div>\s*<\/div>\s*\}\)\s*|\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/motion.div>\s*<\/div>\s*\}\)\s*|\s*<\/div>\s*<\/motion.div>\s*<\/div>\s*\}\)\s*)(?=\{activeView === 'volume_hub' && \()/;
const match = code.match(regex);
if (match) {
  // We want the end of this block to exactly be:
  //             </div>
  //           </motion.div>
  //         </div>
  //       )}
  
  const correctBlock = match[1].replace(/<\/div>\s*$/g, '') + `
            </div>
          </motion.div>
        </div>
      )}

      `;
  code = code.replace(regex, correctBlock);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Fixed div nesting!');
} else {
  console.log('Could not match regex to fix div nesting.');
}

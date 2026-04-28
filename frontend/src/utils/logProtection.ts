/**
 * Bu dosya production ortamÄ±nda konsol loglarÄ±nÄ± ve geliÅŸtirici araÃ§larÄ±nÄ± engeller
 */

/**
 * Konsol Ã§Ä±ktÄ±larÄ±nÄ± Ã¼retim ortamÄ±nda devre dÄ±ÅŸÄ± bÄ±rakÄ±r
 */
export const disableConsoleInProduction = (): void => {
  if (process.env.NODE_ENV === 'production') {
    // Konsol fonksiyonlarÄ±nÄ± geÃ§ersiz kÄ±lma
    const noop = (): void => {}; 
    
    // TÃ¼m konsol metotlarÄ±nÄ± geÃ§ersiz kÄ±l
    console.log = noop;
    console.info = noop;
    console.warn = noop;
    console.error = noop;
    console.debug = noop;
    console.trace = noop;
    console.dir = noop;
    console.dirxml = noop;
    console.count = noop;
    console.countReset = noop;
    console.time = noop;
    console.timeLog = noop;
    console.timeEnd = noop;
    console.timeStamp = noop;
    console.group = noop;
    console.groupCollapsed = noop;
    console.groupEnd = noop;
    console.clear = noop;

    // console.exception'Ä± da kapat (bazÄ± tarayÄ±cÄ±larda var)
    // @ts-ignore
    if (typeof console.exception === 'function') {
      // @ts-ignore
      console.exception = noop;
    }
  }
};

/**
 * GeliÅŸtirici araÃ§larÄ± engellemek iÃ§in Ã¶nlem alÄ±r
 */
export const preventDevTools = (): void => {
  if (process.env.NODE_ENV === 'production') {
    // DevTools algÄ±lama ve Ã¶nleme
    const devtools = {
      isOpen: false,
      orientation: null as 'vertical' | 'horizontal' | null,
    };

    // F12 tuÅŸunu engelleme
    window.addEventListener('keydown', (e) => {
      if (
        e.key === 'F12' || 
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        (e.ctrlKey && e.shiftKey && e.key === 'J') ||
        (e.ctrlKey && e.key === 'U')
      ) {
        e.preventDefault();
      }
    });

    // SaÄŸ tÄ±klamayÄ± devre dÄ±ÅŸÄ± bÄ±rakma (isteÄŸe baÄŸlÄ±)
    // window.addEventListener('contextmenu', (e) => {
    //   e.preventDefault();
    // });

    // GeliÅŸtirici araÃ§larÄ± kontrolÃ¼ iÃ§in periyodik kontrol
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > 160;
      const heightThreshold = window.outerHeight - window.innerHeight > 160;

      // Firefox Firebug tipi devtools kontrolÃ¼, tipik tarayÄ±cÄ±larda bu yok
      // @ts-ignore
      const hasFirebug = !!(window.Firebug && window.Firebug.chrome && window.Firebug.chrome.isInitialized);

      if (
        !(heightThreshold && widthThreshold) && 
        (hasFirebug || widthThreshold || heightThreshold)
      ) {
        if (!devtools.isOpen || devtools.orientation !== 'vertical') {
          devtools.isOpen = true;
          devtools.orientation = 'vertical';
          // GeliÅŸtirici araÃ§larÄ± aÃ§Ä±ldÄ±ÄŸÄ±nda yapÄ±lacak iÅŸlem
          document.body.innerHTML = '<h1 style="text-align:center;margin-top:50px;">Bu sayfada geliÅŸtirici araÃ§larÄ±nÄ± kullanamazsÄ±nÄ±z</h1>';
        }
      } else if (
        !(heightThreshold && widthThreshold) && 
        (hasFirebug || heightThreshold)
      ) {
        if (!devtools.isOpen || devtools.orientation !== 'horizontal') {
          devtools.isOpen = true;
          devtools.orientation = 'horizontal';
          // GeliÅŸtirici araÃ§larÄ± aÃ§Ä±ldÄ±ÄŸÄ±nda yapÄ±lacak iÅŸlem
          document.body.innerHTML = '<h1 style="text-align:center;margin-top:50px;">Bu sayfada geliÅŸtirici araÃ§larÄ±nÄ± kullanamazsÄ±nÄ±z</h1>';
        }
      } else {
        devtools.isOpen = false;
        devtools.orientation = null;
      }
    };

    setInterval(checkDevTools, 1000);
  }
};

/**
 * TÃ¼m koruma Ã¶nlemlerini uygular
 */
export const applyProductionProtection = (): void => {
  disableConsoleInProduction();
  preventDevTools();
};

export default applyProductionProtection; 

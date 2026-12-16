import { Btn, Eyebrow, Reveal } from '../ui/index.js'
import { images } from '../data/media.js'
import { ResponsiveImage } from './ResponsiveImage.jsx'
export function AltFit() 
{ 
    return <section className="altfit" id="altfit"><div className="altfit-image"><ResponsiveImage src={images.fashion} alt="AltFit fashion collection" width="480" height="600" loading="lazy" decoding="async" sizes="(max-width: 768px) 100vw, 50vw" /></div><Reveal className="altfit-copy"><ResponsiveImage className="altfit-logo" src={images.altfitLogo} alt="AltFit logo" width="150" height="72" loading="lazy" decoding="async" /><Eyebrow>A FASHION LABEL FROM JEZZZARRR LABS</Eyebrow><h2>CODE YOUR<br /><em>DRIP.</em></h2><p>Modern streetwear. Digital creativity. Personal expression.</p><Btn href="/altfit">Explore AltFit</Btn></Reveal>
    </section>
 }

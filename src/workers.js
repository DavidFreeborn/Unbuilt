// Inline bundles also work when the portable edition opens over file://.
import Decoder from './decoder.worker.js?worker&inline'
import {useWorker} from './decoder.js'
useWorker(()=>new Decoder())

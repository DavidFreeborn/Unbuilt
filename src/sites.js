import {africa} from './entries/africa.js'
import {monuments} from './entries/monuments.js'
import {modern} from './entries/modern.js'
import {visions} from './entries/visions.js'
import {illinois} from './entries/illinois.js'

const order=['newton','tatlin','soviets','volkshalle','liverpool','crescent','governor','air','attraction','hassan','bhoj','globe','capitol','fuji','caracas','illinois','ouaga','accra','benard','melnikov','peak','skymile']
const records=[...monuments,...modern,...visions,illinois,...africa]
export const sites=order.map((id,i)=>{
  const record=records.find(s=>s.id===id)
  if(!record)throw Error('Missing design '+id)
  return {...record,number:i+1,name:record.title}
})
export const figureId=s=>'person-'+s.id
export const fmt=s=>Math.round(s.height).toLocaleString('en-GB')+' m'
export const adjacent=(s,delta)=>sites[(s.number-1+delta+sites.length)%sites.length]

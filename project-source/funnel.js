export const headings=['channel','visits','trials','paid']
export const example=[
 ['Organic',14820,5328,1873],
 ['Direct',9650,4011,1100],
 ['Partner',7620,2950,1340],
 ['Social',4330,788,273],
 ['Email',2710,1210,534],
]
export function parseCSV(text){
 const [header,...rows]=text.trim().split(/\r?\n/).filter(x=>x.trim())
 const split=line=>line.split(',').map(s=>s.trim())
 if(!header||split(header).join(',').toLowerCase()!==headings.join(',')||!rows.length)
   throw Error('Use the sample columns in order, with at least one channel.')
 if(rows.length>150)throw Error('Choose a file with up to 150 channels.')
 const seen=new Set()
 return rows.map((line,i)=>{
  const [name,...values]=split(line)
  if(!/^[\p{L}\d][\p{L}\d _.-]{0,35}$/u.test(name)||seen.has(name.toLowerCase()))throw Error('Provide a unique channel name on row '+(i+2)+'.')
  seen.add(name.toLowerCase())
  if(values.length!==3||!values.every(n=>/^\d{1,9}$/.test(n)))throw Error('Enter three whole numbers on row '+(i+2)+'.')
  const [visits,trials,paid]=values.map(Number)
  if(trials>visits||paid>trials)throw Error('Row '+(i+2)+' must have visits ≥ trials ≥ paid.')
  return [name,visits,trials,paid]
 })
}

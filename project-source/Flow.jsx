import {useMemo,useState,useRef} from 'react'
import {ChartNoAxesColumnIncreasing,Upload,ArrowDown,Download,X} from 'lucide-react'
import {headings,example,parseCSV} from './funnel'
import './flow.css'
const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—'
const num=n=>n.toLocaleString('en-US')
const csv='data:text/csv;charset=utf-8,'+encodeURIComponent([headings,...example].join('\n'))
function Graph({totals}){
 const levels=totals.map(n=>totals[0]?n/totals[0]*112:0)
 return <svg role="img" aria-label="Funnel width represents visits, trials and paid customers" viewBox="0 0 900 250" preserveAspectRatio="none">
 <defs><linearGradient id="plasma"><stop stopColor="#bcafff"/><stop offset=".5" stopColor="#9d77ff"/><stop offset="1" stopColor="#733eed"/></linearGradient></defs>
 {Array.from({length:21},(_,i)=>{
 const [a,b,c]=levels.map(l=>(1-i/20)*l)
 return <path key={i} d={`M0 ${125-a} H130 C300 ${125-a} 225 ${125-b} 438 ${125-b} H462 C672 ${125-b} 616 ${125-c} 760 ${125-c} H900 V${125+c} H760 C616 ${125+c} 672 ${125+b} 462 ${125+b} H438 C225 ${125+b} 300 ${125+a} 130 ${125+a} H0Z`} fill={i===0?'url(#plasma)':'none'} stroke="#efe6ff" strokeOpacity=".55" strokeWidth=".8"/>
 })}
 {[300,600].map(x=><path key={x} strokeDasharray="4 6" stroke="#fff" opacity=".68" d={`M${x} 0v250`}/>)}
 </svg>
}
export default function Flow(){
 const [data,setData]=useState(example),[channel,choose]=useState(''),[key,sort]=useState(1),[asc,order]=useState(false)
 const [msg,setMsg]=useState(''),modal=useRef(null)
 const totals=useMemo(()=>[1,2,3].map(i=>data.reduce((n,row)=>!channel||row[0]===channel?n+row[i]:n,0)),[data,channel])
 const rows=[...data].sort((a,b)=>(asc?1:-1)*(key===4?((a[3]/a[1]||0)-(b[3]/b[1]||0)):a[key]-b[key]))
 async function read(e){
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try{
    if(file.size>64000)throw Error('Please choose a CSV smaller than 64 KB.')
    const imported=parseCSV(await file.text())
    setData(imported);choose('');setMsg('');modal.current.close()
  }catch(error){setMsg(error.message)}
 }
 return <main className="flow">
 <header><span className="brand"><ChartNoAxesColumnIncreasing/>FlowLens</span><div className="group"><small>{data===example?'Sample data':'Imported data'}</small>
 {data!==example&&<button onClick={()=>{setData(example);choose('')}}>Reset</button>}
 <button className="prime" onClick={()=>{setMsg('');modal.current.showModal()}}><Upload size={16}/>Import CSV</button></div></header>
 <div className="row wrap"><h1>Conversion funnel</h1><select aria-label="Channel" value={channel} onChange={e=>choose(e.target.value)}><option value="">All channels</option>{data.map(([name])=><option key={name}>{name}</option>)}</select></div>
 <section><div className="metrics">{['Visits','Trials','Paid'].map((title,i)=><div key={title}><small>0{i+1} / {title}</small><h2>{num(totals[i])}</h2><span>{i===0?'Starting volume':pct(totals[i],totals[i-1])+' of '+(i===1?'visits':'trials')}</span></div>)}</div>
 <Graph totals={totals}/><p>Overall conversion&emsp;<strong>{pct(totals[2],totals[0])}</strong></p></section>
 <h3>Channel breakdown</h3>
 <div className="tableview"><table><thead><tr><th>Channel</th>{['Visits','Trials','Paid','Conversion'].map((s,i)=><th key={s} aria-sort={key===i+1?(asc?'ascending':'descending'):'none'}><button onClick={()=>{order(key===i+1?!asc:false);sort(i+1)}}>{s}{key===i+1&&<ArrowDown style={{rotate:asc?'180deg':'0deg'}} size={13}/>}</button></th>)}</tr></thead>
 <tbody>{rows.map(r=><tr key={r[0]} className={channel===r[0]?'chosen':''}><td><button onClick={()=>choose(channel===r[0]?'':r[0])}>{r[0]}</button></td>{r.slice(1).map((n,i)=><td key={i}>{num(n)}</td>)}<td>{pct(r[3],r[1])}</td></tr>)}</tbody></table></div>
 <dialog ref={modal}><div className="row"><h2>Import channels</h2><button aria-label="Close" onClick={()=>modal.current.close()}><X size={16}/></button></div>
 <p>Choose a simple CSV with one row per channel, using the headers below. Files stay in your browser.</p><code>channel,visits,trials,paid</code>
 <p><a download="channels.csv" href={csv}><Download size={17}/> Download sample CSV</a></p>
 <input type="file" aria-label="Upload CSV" accept=".csv,text/csv" onChange={read}/><p role="alert">{msg}</p></dialog>
 </main>
}

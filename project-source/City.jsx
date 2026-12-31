import {createElement,useEffect,useRef,useState} from 'react'
import {CloudSun,Search,Sun,Cloud,CloudRain,Wind,Droplets,MapPin} from 'lucide-react'
import './city.css'
const sample={name:'Surat, India',temp:29,humid:64,wind:13,code:1,days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],high:[32,33,35,31,29,30,32],low:[21,20,23,24,22,23,22],codes:[1,2,0,61,63,3,1]}
const icon=code=>code===0?Sun:code<=2?CloudSun:code<=48?Cloud:CloudRain
function condition(c){return c===0?'Clear sky':c<=2?'Partly cloudy':c===3?'Overcast':c<=48?'Fog':c<=57?'Drizzle':c<=67?'Rain':c<=77?'Snow':c<=82?'Showers':c<=86?'Snow showers':'Thunderstorms'}
export default function City(){
 const [data,setData]=useState(sample),[places,setPlaces]=useState([]),[msg,say]=useState(''),[query,setQuery]=useState(''),[fahrenheit,setF]=useState(false),[loading,busy]=useState(false)
 const request=useRef(null)
 useEffect(()=>()=>request.current?.abort(),[])
 async function load(url,done){
  request.current?.abort()
  const controller=request.current=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),9000)
  busy(true);say('');setPlaces([])
  try{
    const res=await fetch(url,{signal:controller.signal})
    if(!res.ok)throw new Error()
    const result=await res.json()
    if(controller===request.current)done(result)
  }catch{if(request.current===controller)say('Weather unavailable. The last view is still here. Try again.')}
  finally{clearTimeout(timeout);if(request.current===controller)busy(false)}
 }
 function search(e){
  e.preventDefault()
  if(query.trim().length<2){say('Enter at least two characters.');return}
  load('https://geocoding-api.open-meteo.com/v1/search?count=5&name='+encodeURIComponent(query.trim()),r=>{
   if(!r.results?.length)say('No city found. Try another spelling.')
   else setPlaces(r.results)
  })
 }
 function forecast(place){
  const url=new URL('https://api.open-meteo.com/v1/forecast')
  url.search=new URLSearchParams({latitude:place.latitude,longitude:place.longitude,timezone:'auto',current:'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',daily:'weather_code,temperature_2m_max,temperature_2m_min',forecast_days:7})
  load(url,({current:c,daily:d})=>{
    if(![c.temperature_2m,c.relative_humidity_2m,c.wind_speed_10m,c.weather_code].every(Number.isFinite)||[d.weather_code,d.temperature_2m_max,d.temperature_2m_min].some(row=>row.length!==7||!row.every(Number.isFinite)))throw new Error()
    setData({name:[place.name,place.country].filter(Boolean).join(', '),time:c.time.replace('T',' '),temp:c.temperature_2m,humid:c.relative_humidity_2m,wind:c.wind_speed_10m,code:c.weather_code,days:d.time.map(day=>new Date(day+'T12:00:00').toLocaleDateString('en',{weekday:'short'})),high:d.temperature_2m_max,low:d.temperature_2m_min,codes:d.weather_code});setQuery('')
  })
 }
 const temp=t=>Math.round(fahrenheit?t*1.8+32:t)+'°'
 const min=Math.min(...data.low),span=Math.max(...data.high)-min||1
 const y=n=>84-(n-min)*68/span
 const points=values=>values.map((n,i)=>[i*100+50,y(n)].join(",")).join(" ")
 return <main className="city">
 <header><div className="brand"><CloudSun/>Citycast</div><form onSubmit={search}><input placeholder="Find a city" maxLength={80} value={query} aria-label="City" onChange={e=>{setQuery(e.target.value);setPlaces([])}}/><button aria-label="Search" disabled={loading}><Search size={18}/></button>
 {places.length>0&&<div className="matches">{places.map(p=><button type="button" key={p.id} onClick={()=>forecast(p)}>{[p.name,p.admin1,p.country].filter(Boolean).join(', ')}</button>)}<button type="button" onClick={()=>setPlaces([])}>Dismiss</button></div>}
 </form><button aria-label="Switch temperature units" onClick={()=>setF(!fahrenheit)}>{fahrenheit?'°F':'°C'}</button></header>
 <div role="status">{loading?'Looking up weather…':msg}</div>
 <div className="city-title">
   <h1><MapPin size={23}/>{data.name}</h1>
   <span>{data.time?'Local time · '+data.time:'Sample forecast'}</span>
 </div>
 <section className="conditions">
   <div className="reading">{createElement(icon(data.code),{strokeWidth:1.55})}<strong>{temp(data.temp)}</strong>
     <div><h2>{condition(data.code)}</h2><span>High {temp(data.high[0])} · Low {temp(data.low[0])}</span></div>
   </div>
   <div className="metrics">
    <div><span><Droplets/>Humidity</span><b>{data.humid}%</b></div>
    <div><span><Wind/>Wind</span><b>{Math.round(data.wind)} km/h</b></div>
   </div>
 </section>
 <section className="week">
  <div className="row"><h2>7-day forecast</h2><div className="legend"><span>High</span><span>Low</span></div></div>
  <div className="series">
    {data.days.map((day,i)=>{const Icon=icon(data.codes[i]);return <div key={i}>
      <span>{day}</span><Icon aria-label={condition(data.codes[i])} className={data.codes[i]<3?'sun':''}/>
    </div>})}
  </div>
  <div className="plot">
   <svg viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true">
    <polygon points={points(data.high)+' '+points(data.low).split(' ').reverse().join(' ')} fill="#1b3554"/>
    {[data.high,data.low].map((values,i)=><polyline key={i} points={points(values)} fill="none" stroke={i?'#99aecb':'#73b6fc'} strokeWidth="2" vectorEffect="non-scaling-stroke"/>)}
   </svg>
   {[data.high,data.low].map((values,j)=>values.map((n,i)=>
    <div className={j?'low':'high'} key={i} style={{left:(i+.5)*100/7+'%',top:y(n)+'%'}}>
      <span>{temp(n)}</span>
    </div>))}
  </div>
 </section>
 <div className="row source"><a href="https://open-meteo.com/" rel="noreferrer" target="_blank">Weather by Open-Meteo ↗</a>
 <button onClick={()=>forecast({name:'Surat',country:'India',latitude:21.17,longitude:72.83})} disabled={loading}>Live Surat forecast ↗</button></div>
 </main>
}

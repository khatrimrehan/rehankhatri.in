import {useState} from 'react'
import {Grid2X2,ArrowRight,Check} from 'lucide-react'
import {useRecords} from './store'
import './room.css'
const zones=['Atrium','North window','Studio','Garden']
function localDay(){const now=new Date();return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')}
function code(id){return 'ABCD'[Math.floor(id/6)]+String(id%6+1).padStart(2,'0')}
export default function Room(){
 const [day,setDay]=useState(localDay),[slot,setSlot]=useState('Morning'),[seat,select]=useState(null)
 const [bookings,save,warning]=useRecords('rk-studio-v1',[])
 const [status,say]=useState('')
 const [confirm,setConfirm]=useState(false)
 const current=bookings.find(b=>b.day===day&&b.slot===slot)
 function busy(id){return [3,7,9,14,19].includes((id+(slot==='Morning'?0:2)+Number(day.slice(-2)))%24)}
 function reserve(){
  if(!seatValid)return
  const next=bookings.filter(b=>b!==current)
  save([...next,{day,slot,seat}]);setConfirm(false);say('Desk '+code(seat)+' reserved in this browser.')
 }
 function cancel(item){save(bookings.filter(b=>b!==item));say('Reservation cancelled.');setConfirm(false)}
 function reset(){select(null);say('');setConfirm(false)}
 const seatValid=day>=localDay()&&seat!==null&&!busy(seat)&&seat!==current?.seat
 return <main className="room"><header><div className="brand"><Grid2X2/>Roomshift</div><small>STUDIO 03&emsp;/&emsp;DEMO</small></header>
 <div className="row wrap"><h1>Choose your desk.</h1><div className="group"><input aria-label="Booking date" required type="date" min={localDay()} value={day} onChange={e=>{setDay(e.target.value);reset()}}/><select aria-label="Session" value={slot} onChange={e=>{setSlot(e.target.value);reset()}}><option>Morning</option><option>Afternoon</option></select></div></div>
 <section><div className="plan">{zones.map((z,i)=><div key={z} className="zone">
 <small>0{i+1}&emsp;{z}</small><div>{Array.from({length:6},(_,j)=>{
 const id=i*6+j, booked=current?.seat===id
 return <button key={id} disabled={busy(id)} aria-pressed={seat===id} aria-label={code(id)+(booked?' reserved':'')} className={booked?'reserved':''} onClick={()=>{select(id);setConfirm(false);say('')}}>{booked?<Check size={15}/>:code(id)}</button>
 })}</div></div>)}</div>
 <aside><small>{slot}&emsp;/&emsp;{slot==='Morning'?'09–13':'14–18'}</small><h2>{seat===null?'Pick a desk':code(seat)}</h2>
 <p>{seat===null?'Select an available seat.':zones[Math.floor(seat/6)]+' · '+(seat%2?'External monitor':'Standing desk')}</p>
 <div className="key"><span>Available</span><span>Occupied</span><span>Selected</span></div>
 {confirm?<div className="group"><button className="prime" onClick={reserve}>Confirm move</button><button onClick={()=>setConfirm(false)}>Keep {code(current.seat)}</button></div>:<button className="prime" disabled={!seatValid} onClick={()=>current?setConfirm(true):reserve()}>{current?.seat===seat?'Reserved':current?'Move reservation':'Reserve desk'}<ArrowRight size={18}/></button>}
 <p role="status">{!day||day<localDay()?'Choose today or a future date.':status}</p></aside></section>
 <div className="row wrap"><h3>My reservations ({bookings.length})</h3><small>{warning?'Storage unavailable':'Local simulation · no real bookings'}</small></div>
 {bookings.map(b=><div className="row booking" key={b.day+b.slot}><span>{code(b.seat)}&emsp;{b.day} · {b.slot}</span><button onClick={()=>cancel(b)}>Cancel</button></div>)}
 </main>
}

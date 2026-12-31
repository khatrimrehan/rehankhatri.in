import {useRef,useState} from 'react'
import {Layers,Plus,Search,MessageSquare,ArrowUpRight,X,Check} from 'lucide-react'
import {useRecords} from './store'
import './relay.css'
const statuses=['Inbox','In progress','Resolved']
const seed=[
 ['Invoice download fails','Mira Shah','High',0,'Exporting last month’s invoice opens an empty tab.'],
 ['Update team permissions','Leo Morgan','Normal',1,'Enable the editor role for the content team.'],
 ['Reset link expired','Chris Ma','High',1,'The password email arrives after the reset link expires.'],
 ['Change billing address','Bea Jones','Low',2,'Billing address updated for the next invoice.'],
 ['Import stops at row 80','Arjun Roy','Normal',0,'Please check the date format on row 81.'],
 ['Invite a new teammate','Drew Park','Normal',2,'Invitation was delivered to the corrected address.'],
 ['Missing receipt','Eva Lin','Low',0,'Please check whether a receipt was issued.']
].map(([title,name,priority,status,note],i)=>({id:841-i,title,name,priority,status,note}))
export default function Relay(){
 const [tickets,save,warning]=useRecords('rk-desk-v1',seed)
 const [query,search]=useState(''),[filter,setFilter]=useState('All priorities'),[edit,setEdit]=useState(null)
 const dialog=useRef(),view=tickets.filter(t=>(filter==='All priorities'||t.priority===filter)&&[t.title,t.name,t.id,t.note].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const change=t=>save(tickets.map(x=>x.id===t.id?t:x))
 function open(ticket){setEdit(ticket);dialog.current.showModal()}
 function submit(e){
  e.preventDefault()
  if(!edit.title.trim()||!edit.name.trim())return
  if(edit.id)change(edit)
  else save([{...edit,id:1+Math.max(840,...tickets.map(t=>t.id))},...tickets])
  dialog.current.close()
 }
 return <main className="relay">
 <header><div className="brand"><Layers/>RelayDesk</div><small>SUPPORT / DEMO</small></header>
 <div className="row"><h1>Support queue</h1><button className="prime" onClick={()=>open({title:'',name:'',status:0,priority:'Normal',note:''})}><Plus size={18}/>New ticket</button></div>
 <div className="row tools"><label><Search size={19}/><input aria-label="Search tickets" placeholder="Search tickets" value={query} onChange={e=>search(e.target.value)}/></label>
 <select aria-label="Priority" value={filter} onChange={e=>setFilter(e.target.value)}>{['All priorities','High','Normal','Low'].map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="board">{statuses.map((s,i)=><section key={s}>
 <div className="row"><h2><i/>{s}</h2><small>{view.filter(t=>t.status===i).length}</small></div>
 {view.filter(t=>t.status===i).map(t=><button className="ticket" key={t.id} onClick={()=>open(t)}>
 <div className="row"><small>#{t.id}</small><small className={t.priority}>{t.priority}</small></div>
 <h3>{t.title}</h3><div className="row"><span><span className="avatar">{t.name.trim().slice(0,1)}</span>{t.name}</span>{i===2?<Check size={17}/>:<ArrowUpRight size={18}/>}</div></button>)}
 {!view.some(t=>t.status===i)&&<p>No matching tickets</p>}
 </section>)}</div>
 <p className="dim"><MessageSquare size={15}/> Select a ticket to edit or move it. {warning?'Changes are in memory only.':'Saved in this browser.'}</p>
 <dialog ref={dialog}>{edit&&<form onSubmit={submit}>
 <div className="row"><h2>{edit.id?'Ticket #'+edit.id:'New ticket'}</h2><button type="button" aria-label="Close" onClick={()=>dialog.current.close()}><X size={16}/></button></div>
 {['title','name'].map(k=><label key={k}>{k==='title'?'Subject':'Customer'}<input required pattern=".*\S.*" maxLength={k==='title'?75:30} value={edit[k]} onChange={e=>setEdit({...edit,[k]:e.target.value})}/></label>)}
 <label>Details<textarea maxLength={500} value={edit.note} onChange={e=>setEdit({...edit,note:e.target.value})}/></label>
 <div className="row wrap"><label>Priority<select value={edit.priority} onChange={e=>setEdit({...edit,priority:e.target.value})}>{['Low','Normal','High'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Status<select value={edit.status} onChange={e=>setEdit({...edit,status:+e.target.value})}>{statuses.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label></div>
 <button className="prime">Save ticket</button>
 </form>}</dialog></main>
}

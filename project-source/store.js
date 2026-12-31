import {useState} from 'react'
export function useRecords(key,seed){
  const [warning,setWarning]=useState(false)
  const [items,setItems]=useState(()=>{
    try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))return saved}catch{ /* Storage can be disabled in previews. */ }
    return seed
  })
  function save(next){
    setItems(next)
    try{localStorage.setItem(key,JSON.stringify(next));setWarning(false)}catch{setWarning(true)}
  }
  return [items,save,warning]
}

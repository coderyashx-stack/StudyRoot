import React from 'react';

export default function TreeBoard({ trees = 0 }: { trees?: number }) {
  return (
    <div className="card">
      <h4>Forest</h4>
      <div style={{display:'flex', gap:12}}>
        {Array.from({ length: trees }).map((_, i) => (
          <div key={i} style={{width:80, height:120, background: 'linear-gradient(180deg, #77a, #0a4)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', color:'white'}}>🌳</div>
        ))}
        {trees === 0 && <div>No trees yet — start focusing!</div>}
      </div>
    </div>
  );
}

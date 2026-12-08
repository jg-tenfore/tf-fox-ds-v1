import{i as e}from"./preload-helper-tpQASj4C.js";import{d as t}from"./iframe-6d_083tn.js";import{_ as n,g as r,i,n as a,t as o,u as s,y as c}from"./nov-30-2026-punch-checkout-BZ3w0PzD.js";var l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,w,T;e((()=>{l=t(),c(),u={title:`Reviews/Nov 30 – Checkout Punchcards/Flows`,id:`nov-30-2026-punch-checkout`,parameters:{layout:`fullscreen`,docs:{description:{component:`Nov 30, 2026: using a punch card on Fox, in two flows.
 1. At payment: the punched product goes to $0; pay the rest, or complete a $0 order.
 2. At booking: golf shows the punch card but punches at check-in; simulator bays use a
    punch on reservation (one punch = one reservation).
Every story is clickable to its done screen.`}}}},d={name:`1a · Checkout · punch + pay the rest`,render:()=>(0,l.jsx)(r,{lines:[a,o]})},f={name:`1b · Checkout · $0, complete order`,render:()=>(0,l.jsx)(r,{lines:[a]})},p={name:`1c · Checkout · more buckets than punches`,render:()=>(0,l.jsx)(r,{lines:[{...a,qty:2}],punchCard:{name:`Range Balls — Large Bucket`,left:1,total:10}})},m={name:`1d · Checkout · punch not used`,render:()=>(0,l.jsx)(r,{lines:[a,o],defaultUsePunch:!1})},h={name:`1e · Order complete`,render:()=>(0,l.jsx)(r,{lines:[a],initialDone:!0})},g={name:`2a · Tee time · punch at check-in`,render:()=>(0,l.jsx)(n,{})},_={name:`2b · Tee time booked`,render:()=>(0,l.jsx)(n,{initialDone:!0})},v={name:`3a · Simulator bay · 1 punch on reserve`,render:()=>(0,l.jsx)(i,{})},y={name:`3b · Simulator bay · pay by card, keep punches`,render:()=>(0,l.jsx)(i,{initialMethod:`card`})},b={name:`3c · Simulator bay · no punches left`,render:()=>(0,l.jsx)(i,{punchCard:{name:`Simulator Membership`,left:0,total:5},upcoming:[{date:`Tue, Dec 2`,time:`6:00 PM`,bay:`Bay 5`},{date:`Thu, Dec 4`,time:`7:30 PM`,bay:`Bay 1`}]})},x={name:`3d · Bay reserved`,render:()=>(0,l.jsx)(i,{initialDone:!0})},S={name:`4a · Profile · range bucket card`,render:()=>(0,l.jsx)(s,{initialCard:`range`})},C={name:`4b · Profile · green fee card`,render:()=>(0,l.jsx)(s,{initialCard:`golf`})},w={name:`4c · Profile · simulator membership`,render:()=>(0,l.jsx)(s,{initialCard:`sim`})},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "1a · Checkout · punch + pay the rest",
  render: () => <ShopPunchCheckout lines={[BUCKET, BALLS]} />
}`,...d.parameters?.docs?.source},description:{story:`A bucket and a dozen balls: the bucket is punched to $0, the balls are paid by card.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  name: "1b · Checkout · $0, complete order",
  render: () => <ShopPunchCheckout lines={[BUCKET]} />
}`,...f.parameters?.docs?.source},description:{story:`Only the bucket: the punch covers everything, so there's nothing to pay.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  name: "1c · Checkout · more buckets than punches",
  render: () => <ShopPunchCheckout lines={[{
    ...BUCKET,
    qty: 2
  }]} punchCard={{
    name: "Range Balls — Large Bucket",
    left: 1,
    total: 10
  }} />
}`,...p.parameters?.docs?.source},description:{story:`Two buckets with one punch left: one is punched, one is paid.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: "1d · Checkout · punch not used",
  render: () => <ShopPunchCheckout lines={[BUCKET, BALLS]} defaultUsePunch={false} />
}`,...m.parameters?.docs?.source},description:{story:`The golfer unticks the punch card: the order is paid in full.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  name: "1e · Order complete",
  render: () => <ShopPunchCheckout lines={[BUCKET]} initialDone />
}`,...h.parameters?.docs?.source},description:{story:`After Complete order on a $0 order: punches left on the card.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  name: "2a · Tee time · punch at check-in",
  render: () => <TeeTimePunch />
}`,...g.parameters?.docs?.source},description:{story:`The golfer is told they have a punch card; nothing is punched at booking.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  name: "2b · Tee time booked",
  render: () => <TeeTimePunch initialDone />
}`,..._.parameters?.docs?.source},description:{story:`Booked: a reminder to show the punch card at the pro shop.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: "3a · Simulator bay · 1 punch on reserve",
  render: () => <BayPunch />
}`,...v.parameters?.docs?.source},description:{story:`One punch is used when the bay is reserved; $0 due.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: "3b · Simulator bay · pay by card, keep punches",
  render: () => <BayPunch initialMethod="card" />
}`,...y.parameters?.docs?.source},description:{story:`A member with punches left chooses to pay by card: allowed, and the page says the punches stay.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  name: "3c · Simulator bay · no punches left",
  render: () => <BayPunch punchCard={{
    name: "Simulator Membership",
    left: 0,
    total: 5
  }} upcoming={[{
    date: "Tue, Dec 2",
    time: "6:00 PM",
    bay: "Bay 5"
  }, {
    date: "Thu, Dec 4",
    time: "7:30 PM",
    bay: "Bay 1"
  }]} />
}`,...b.parameters?.docs?.source},description:{story:`All punches used or held by upcoming bookings: the punch option is off, the bay is paid by card.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  name: "3d · Bay reserved",
  render: () => <BayPunch initialDone />
}`,...x.parameters?.docs?.source},description:{story:`Reserved with a punch: punches left on the membership.`,...x.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  name: "4a · Profile · range bucket card",
  render: () => <PunchCardProfile initialCard="range" />
}`,...S.parameters?.docs?.source},description:{story:`Punches left, a barcode and a code to use at the register, and the punch history.`,...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  name: "4b · Profile · green fee card",
  render: () => <PunchCardProfile initialCard="golf" />
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  name: "4c · Profile · simulator membership",
  render: () => <PunchCardProfile initialCard="sim" />
}`,...w.parameters?.docs?.source},description:{story:`Upcoming bay bookings show in the history, holding their punch.`,...w.parameters?.docs?.description}}},T=[`ShopPartial`,`ShopFree`,`ShopOnePunchLeft`,`ShopPunchOff`,`ShopDone`,`TeeTime`,`TeeTimeDone`,`Bay`,`BayPayByCard`,`BayOutOfPunches`,`BayDone`,`ProfileRange`,`ProfileGolf`,`ProfileSim`]}))();export{v as Bay,x as BayDone,b as BayOutOfPunches,y as BayPayByCard,C as ProfileGolf,S as ProfileRange,w as ProfileSim,h as ShopDone,f as ShopFree,p as ShopOnePunchLeft,d as ShopPartial,m as ShopPunchOff,g as TeeTime,_ as TeeTimeDone,T as __namedExportsOrder,u as default};
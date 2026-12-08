import{i as e}from"./preload-helper-tpQASj4C.js";import{d as t}from"./iframe-6d_083tn.js";import{a as n,r}from"./dec-01-2026-punch-several-items-FIEUIEGh.js";var i,a,o,s,c,l,u,d,f,p,m,h;e((()=>{i=t(),n(),a={options:{phone390:{name:`Phone (390 × 844)`,styles:{width:`390px`,height:`844px`},type:`mobile`}}},o={title:`Reviews/Dec 1 – Punch cards on several items/Options`,id:`dec-01-2026-punch-several-items`,parameters:{layout:`fullscreen`}},s={name:`Option 1 · default`,render:()=>(0,i.jsx)(r,{option:1})},c={name:`Option 1 · lesson off, 1 of 2 buckets`,render:()=>(0,i.jsx)(r,{option:1,initialChoice:{"l-bucket":1,"l-lesson":0}})},l={name:`Option 2 · default`,render:()=>(0,i.jsx)(r,{option:2})},u={name:`Option 2 · lesson unchecked`,render:()=>(0,i.jsx)(r,{option:2,initialChoice:{"l-bucket":2,"l-lesson":0}})},d={name:`Option 3 · asking about the lesson`,render:()=>(0,i.jsx)(r,{option:3})},f={name:`Option 3 · answered Pay $90`,render:()=>(0,i.jsx)(r,{option:3,initialAnswered:[`l-lesson`]})},p={name:`Option 3 · settings open`,render:()=>(0,i.jsx)(r,{option:3,settingsOpen:!0})},m={name:`Option 3 · asking · phone`,parameters:{viewport:a},globals:{viewport:{value:`phone390`,isRotated:!1}},render:()=>(0,i.jsx)(r,{option:3})},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "Option 1 · default",
  render: () => <SeveralItemsCheckout option={1} />
}`,...s.parameters?.docs?.source},description:{story:`Every covered line has its own switch, all on: buckets take 2 punches, the lesson 1. Total $19.11.`,...s.parameters?.docs?.description}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "Option 1 · lesson off, 1 of 2 buckets",
  render: () => <SeveralItemsCheckout option={1} initialChoice={{
    "l-bucket": 1,
    "l-lesson": 0
  }} />
}`,...c.parameters?.docs?.source},description:{story:`Lesson switched off and the stepper at 1 of 2 buckets: 1 punch, one bucket paid. Total $123.99.`,...c.parameters?.docs?.description}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: "Option 2 · default",
  render: () => <SeveralItemsCheckout option={2} />
}`,...l.parameters?.docs?.source},description:{story:`The punch card is a payment method: 3 punches cover $118.00, the card on file pays $19.11.`,...l.parameters?.docs?.description}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  name: "Option 2 · lesson unchecked",
  render: () => <SeveralItemsCheckout option={2} initialChoice={{
    "l-bucket": 2,
    "l-lesson": 0
  }} />
}`,...u.parameters?.docs?.source},description:{story:`The golfer unchecked the lesson: 2 punches cover $28.00, the card on file pays $109.11.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "Option 3 · asking about the lesson",
  render: () => <SeveralItemsCheckout option={3} />
}`,...d.parameters?.docs?.source},description:{story:`Buckets applied on their own; the lesson asks in its line, and the button says Answer 1 question.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  name: "Option 3 · answered Pay $90",
  render: () => <SeveralItemsCheckout option={3} initialAnswered={["l-lesson"]} />
}`,...f.parameters?.docs?.source},description:{story:`The golfer chose Pay $90: 2 punches, 3 lesson punches stay on the card. Total $109.11.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  name: "Option 3 · settings open",
  render: () => <SeveralItemsCheckout option={3} settingsOpen />
}`,...p.parameters?.docs?.source},description:{story:`Punch card settings: Automatically, Ask me or Pro Shop only for each item. The cart follows.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: "Option 3 · asking · phone",
  parameters: {
    viewport: PHONE_VIEWPORT
  },
  globals: {
    viewport: {
      value: "phone390",
      isRotated: false
    }
  },
  render: () => <SeveralItemsCheckout option={3} />
}`,...m.parameters?.docs?.source},description:{story:`Option 3 on a phone: the pay button becomes Answer 1 question and scrolls to the lesson.`,...m.parameters?.docs?.description}}},h=[`Option1Default`,`Option1LessonOff`,`Option2Default`,`Option2LessonUnchecked`,`Option3Asking`,`Option3PaidLesson`,`Option3Settings`,`Option3Mobile`]}))();export{s as Option1Default,c as Option1LessonOff,l as Option2Default,u as Option2LessonUnchecked,d as Option3Asking,m as Option3Mobile,f as Option3PaidLesson,p as Option3Settings,h as __namedExportsOrder,o as default};
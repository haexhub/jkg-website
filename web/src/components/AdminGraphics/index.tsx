/* eslint-disable @next/next/no-img-element */
import React from 'react'

// Originale aus dem Schulauftritt (public/favicon.png, public/jkg-logo.jpg)
export const AdminIcon = () => <img src="/favicon.png" alt="" width={30} height={30} />

export const AdminLogo = () => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
    <img
      src="/jkg-logo.jpg"
      alt="Johannes-Kepler-Gymnasium Chemnitz"
      width={108}
      height={80}
      style={{ background: '#fff', borderRadius: 6, padding: 4 }}
    />
    <span style={{ lineHeight: 1.15 }}>
      <strong style={{ display: 'block', fontSize: 20 }}>Johannes-Kepler-Gymnasium</strong>
      <span style={{ opacity: 0.7 }}>Website-Redaktion</span>
    </span>
  </span>
)

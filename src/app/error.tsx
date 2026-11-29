"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <div className="workspace-loading"><div className="loading-logo">L<span>R</span></div><h1>A little pause in the connection.</h1><p>Your workspace couldn’t load. Let’s give it another try.</p><button className="button button-primary" onClick={reset}>Reconnect to LocalReach</button></div>; }

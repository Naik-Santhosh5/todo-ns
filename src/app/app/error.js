"use client";
export default function WorkspaceError({ reset }) { return <div className="workspace-error" role="alert"><span className="error-mark">!</span><h1>This view couldn’t load</h1><p>Your data is safe. Try again in a moment.</p><button className="button" onClick={() => reset()}>Try again</button></div>; }

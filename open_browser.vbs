Set req = CreateObject("MSXML2.ServerXMLHTTP.6.0")
Set wshShell = CreateObject("WScript.Shell")

' Set short timeout (1 sec resolve, 1 sec connect, 1 sec send, 1 sec receive)
req.setTimeouts 1000, 1000, 1000, 1000

connected = False

' Poll localhost:3000 for up to 60 seconds until the Next.js dev server responds
For i = 1 To 60
    On Error Resume Next
    req.open "GET", "http://localhost:3000", False
    req.send ""
    
    If Err.Number = 0 Then
        connected = True
        Exit For
    End If
    
    Err.Clear
    On Error GoTo 0
    WScript.Sleep 1000
Next

' Once localhost:3000 is online and responding, open it in the default browser
If connected Then
    wshShell.Run "http://localhost:3000"
End If

param($dir)
Add-Type @"
using System;using System.Text;using System.Collections.Generic;using System.Runtime.InteropServices;
public class Win{delegate bool P(IntPtr h,IntPtr l);[DllImport("user32.dll")]static extern bool EnumWindows(P p,IntPtr l);[DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder s,int n);[DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
public static List<string> List(){var r=new List<string>();EnumWindows((h,l)=>{if(IsWindowVisible(h)){var c=new StringBuilder(200);var t=new StringBuilder(300);GetClassName(h,c,200);GetWindowText(h,t,300);r.Add(h+"|"+c+"|"+t);}return true;},IntPtr.Zero);return r;}}
"@
$base=[Win]::List(); $seen=@{}
Start-Process "$dir\electron.exe"
$t=Get-Date
while(((Get-Date)-$t).TotalSeconds -lt 20){ foreach($w in [Win]::List()){ if($base -notcontains $w -and !$seen[$w]){ $seen[$w]=1; "{0,6:N2}s janela: {1}" -f ((Get-Date)-$t).TotalSeconds,$w } }; Start-Sleep -Milliseconds 5 }
"log:"; Get-Content "$dir\log.txt"
"app.asar igual a v2: " + ((Get-FileHash "$dir\resources\app.asar").Hash -eq (Get-FileHash "$dir\v2.bin").Hash)
"sobrou processo: " + (@(Get-Process electron -ErrorAction SilentlyContinue).Count)

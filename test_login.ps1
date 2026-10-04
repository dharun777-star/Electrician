$body = @{ username = 'admin'; password = 'admin123' } | ConvertTo-Json
try {
    $res = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body $body
    Write-Output "SUCCESS: Token received, Role=$($res.role), Username=$($res.username)"
} catch {
    Write-Output "ERROR: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        Write-Output "BODY: $($reader.ReadToEnd())"
    }
}

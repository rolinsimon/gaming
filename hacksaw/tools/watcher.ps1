# PowerShell version of watcher.sh for Windows compatibility
# Requires PowerShell 5.1 or later

param(
    [string]$Game,
    [switch]$Watch,
    [switch]$Once,
    [switch]$NoWatch,
    [string]$Env,
    [switch]$CodeOnly,
    [switch]$Help
)

$ErrorActionPreference = "Stop"
$global:SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path
$global:PROJECT_ROOT = Resolve-Path (Join-Path $global:SCRIPT_DIR "..\..\..")

# Default values (can be overridden by environment variables)
$global:DOCKER_IMAGE = if ($env:HS_BUILD_DOCKER_IMAGE) { $env:HS_BUILD_DOCKER_IMAGE } else { "hacksawgaming/hacksaw-dev:4.3.6-5" }
$global:GAME_NAME = if ($env:GAME_NAME) { $env:GAME_NAME } else { "tikitopia" }
$global:CONTAINER_GAME = if ($env:HS_BUILD_CONTAINER_WORKDIR) { $env:HS_BUILD_CONTAINER_WORKDIR } else { "slot_tikitopiamoneybelt" }
$global:CONTAINER_WORKDIR = if ($env:HS_BUILD_CONTAINER_WORKDIR) { $env:HS_BUILD_CONTAINER_WORKDIR } else { "/workspaces/slot_tikitopiamoneybelt" }
$global:HOST_BUILD_COMMAND = if ($env:HS_BUILD_HOST_COMMAND) { $env:HS_BUILD_HOST_COMMAND } else { "bun run build-hacksaw-dev" }
$global:CONTAINER_COMMAND = if ($env:HS_BUILD_CONTAINER_COMMAND) { $env:HS_BUILD_CONTAINER_COMMAND } else { "bun run build" }
$global:CONTAINER_PRE_COMMAND = if ($env:HS_BUILD_CONTAINER_PRE_COMMAND) { $env:HS_BUILD_CONTAINER_PRE_COMMAND } else { "pkill -f fast-live-reload || true" }
$global:DEBOUNCE_SECONDS = if ($env:HS_BUILD_DEBOUNCE) { [double]$env:HS_BUILD_DEBOUNCE } else { 0.5 }
$global:WATCH_EXCLUDE_REGEX = if ($env:HS_BUILD_WATCH_EXCLUDE) { $env:HS_BUILD_WATCH_EXCLUDE } else { "(\.git|node_modules|dist|build|coverage|\.cache|\.tmp|\.swp)$" }
$global:WATCH_MODE = 1
$global:CODE_ONLY = 0

# Process tracking
$global:pipelineJob = $null
$global:scheduledTimer = $null
$global:watchers = @()

# Pipeline job scriptblock (created after function definition)
$global:PIPELINE_JOB_SCRIPTBLOCK = $null

function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "HH:mm:ss"
    Write-Host "[$timestamp] $Message"
}

function Show-Usage {
    @"
Usage: watcher.ps1 [-Game] [-Watch|-Once] [-Env staging|prod] [-CodeOnly] [-Help] 

Options:
  -Game         Game name.
  -Watch        Run in watch mode (default).
  -Once         Run a single build + dev sequence and exit.
  -NoWatch      Same as -Once.
  -Env          Environment to build for: 'staging' or 'prod'.
                If 'staging', runs 'bun run build-hacksaw-staging'.
                If 'prod', runs 'bun run build-hacksaw-prod'.
                If not specified, uses default from HS_BUILD_HOST_COMMAND.
  -CodeOnly     Skip asset and CSS processing, only build and copy code files.
  -Help         Show this message.

Environment overrides:
  HS_BUILD_DOCKER_IMAGE         Docker image filter for the running container.
  HS_BUILD_CONTAINER_WORKDIR    Working directory inside the container.
  HS_BUILD_HOST_COMMAND         Host-side build command (default: bun run build-hacksaw-dev).
  HS_BUILD_CONTAINER_COMMAND    Command executed inside the container (default: bun run build && bun run dev).
  HS_BUILD_CONTAINER_PRE_COMMAND Command executed inside the container before the main command
                                 (default: pkill -f fast-live-reload || true).
  HS_BUILD_WATCH_PATHS          Space-separated list of paths to watch.
  HS_BUILD_WATCH_EXCLUDE        Regex for paths to ignore while watching.
  HS_BUILD_DEBOUNCE             Debounce delay (seconds) applied after file changes (default: 0.5).
"@
}

function Parse-Arguments {
    if ($Help) {
        Show-Usage
        exit 0
    }

    if ($Once -or $NoWatch) {
        $global:WATCH_MODE = 0
    }
    if ($Watch) {
        $global:WATCH_MODE = 1
    }

    if ($Env) {
        switch ($Env.ToLower()) {
            "staging" {
                $global:HOST_BUILD_COMMAND = "bun run build-hacksaw-staging"
            }
            "prod" {
                $global:HOST_BUILD_COMMAND = "bun run build-hacksaw-prod"
            }
            default {
                Write-Error "Error: -Env must be 'staging' or 'prod', got: $Env"
                Show-Usage
                exit 1
            }
        }
    }

    if ($CodeOnly) {
        $global:CODE_ONLY = 1
    }

    if ($Game) {
        switch ($Game){
            "tikitopia" { 
                $global:GAME_NAME ="tikitopia"
                $global:CONTAINER_GAME = "slot_tikitopiamoneybelt"
                $global:CONTAINER_WORKDIR = "/workspaces/slot_tikitopiamoneybelt"
            }
            "dynamike" { 
                $global:GAME_NAME ="dynamike-slot"
                $global:CONTAINER_GAME = "slot_dynamikeboosterbelt"
                $global:CONTAINER_WORKDIR = "/workspaces/slot_dynamikeboosterbelt"
            }
        }
        1
    }
}

function Resolve-WatchPaths {
    $configured = $env:HS_BUILD_WATCH_PATHS
    $rawPaths = @()

    if ($configured) {
        $rawPaths = $configured -split '\s+' | Where-Object { $_ }
    } else {
        $rawPaths = @(
            (Join-Path $global:PROJECT_ROOT "src"),
            (Join-Path $global:PROJECT_ROOT "lib"),
            (Join-Path $global:PROJECT_ROOT "package.json"),
            (Join-Path $global:PROJECT_ROOT "bun.lockb")
        )
    }

    $global:WATCH_PATHS = @()
    foreach ($path in $rawPaths) {
        $resolvedPath = Resolve-Path $path -ErrorAction SilentlyContinue
        if ($resolvedPath) {
            $global:WATCH_PATHS += $resolvedPath.Path
        }
    }

    if ($global:WATCH_PATHS.Count -eq 0) {
        $global:WATCH_PATHS = @($global:PROJECT_ROOT)
    }
}

function Test-ShouldExclude {
    param([string]$Path)
    
    if (-not $global:WATCH_EXCLUDE_REGEX) {
        return $false
    }
    
    try {
        return $Path -match $global:WATCH_EXCLUDE_REGEX
    } catch {
        return $false
    }
}

function Invoke-PipelineInstance {
    $buildCmd = $global:HOST_BUILD_COMMAND
    $gameName = $global:GAME_NAME
    $hsGameDir = $global:CONTAINER_GAME
    
    # If --code-only is set, modify the command to include --code-only
    if ($global:CODE_ONLY -eq 1) {
        if ($buildCmd -match '^bun run build-hacksaw-(dev|staging|prod)$') {
            $envMatch = $matches[1]
            $buildCmd = "node ./lib/hacksaw/tools/build-hacksaw.js --gameName=$gameName --hacksawGameDir=$hsGameDir --env=$envMatch --code-only"
        } elseif ($buildCmd -like "*build-hacksaw.js*") {
            $buildCmd = "$buildCmd --code-only"
        } else {
            $buildCmd = "$buildCmd --code-only"
        }
    }
    
    Write-Log "Running host build: $buildCmd" 

    
    try {
        Push-Location $global:PROJECT_ROOT
            Invoke-Expression $buildCmd 2>&1 | Out-String
        if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne $null) {
            Write-Log "Host build command failed, waiting for further changes..."
            return $false
        }
    } catch {
        Write-Log "Host build command failed: $_"
        return $false
    } finally {
        Pop-Location
    }

    # Find Docker container
    $containerId = docker ps --filter "ancestor=$($global:DOCKER_IMAGE)" --format "{{.ID}}" | Select-Object -First 1

    if (-not $containerId) {
        Write-Host "Error: No running container found with image $($global:DOCKER_IMAGE)"
        return $false
    }

    Write-Log "Using container: $containerId"
    
    # Run pre-command if specified
    if ($global:CONTAINER_PRE_COMMAND) {
        Write-Log "Running container pre-command: $($global:CONTAINER_PRE_COMMAND)"
        $preScript = "cd $($global:CONTAINER_WORKDIR) && $($global:CONTAINER_PRE_COMMAND)"
        #docker exec -i $containerId bash -lc $preScript 2>&1 | Out-Null
    }
    
    Write-Log "Running container command: $($global:CONTAINER_COMMAND)"
    $containerScript = "cd $($global:CONTAINER_WORKDIR) && $($global:CONTAINER_COMMAND)"
    
    if ($global:WATCH_MODE -eq 1) {
        docker exec -i $containerId bash -lc $containerScript
    } else {
        docker exec -it $containerId bash -lc $containerScript
    }
    
    return $true
}

function New-PipelineJobScriptBlock {
    # Returns a scriptblock that creates and starts a pipeline job
    return {
        param($projectRoot, $buildCmd, $dockerImage, $containerWorkdir, $containerCmd, $containerPreCmd, $watchMode, $codeOnly,$gameName,$hsGameDir)
        
        Set-Location $projectRoot 
        Write-Host "Error: No running container found with image $($global:DOCKER_IMAGE)"
        
        # Modify build command for code-only if needed
        if ($codeOnly -eq 1) {
            if ($buildCmd -match '^bun run build-hacksaw-(dev|staging|prod)$') {
                $envMatch = $matches[1]
                $buildCmd = "node ./lib/hacksaw/tools/build-hacksaw.js --gameName=$gameName --hacksawGameDir=$hsGameDir --env=$envMatch --code-only"
            } elseif ($buildCmd -like "*build-hacksaw.js*") {
                $buildCmd = "$buildCmd --code-only"
            } else {
                $buildCmd = "$buildCmd --code-only"
            }
        }
        
        Write-Host "Running host build: $buildCmd" 
        # Run host build
        try {
            Invoke-Expression $buildCmd 2>&1 | Out-String
            if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne $null) {
                return 1
            }
        } catch {
            Write-Host "ERROR: Build failed: $_"
            return 1
        }
        
        # Find container
        $containerId = docker ps --filter "ancestor=$dockerImage" --format "{{.ID}}" | Select-Object -First 1
        if (-not $containerId) {
            Write-Host "ERROR: No running container found"
            return 1
        }
        Write-Host "Using container: $containerId"
        
        # Run pre-command
        if ($containerPreCmd) {
            $preScript = "cd $containerWorkdir && $containerPreCmd"
            #docker exec -i $containerId bash -lc $preScript 2>&1 | Out-Null
        }
        Write-Host "Running container command: $containerCmd"
        
        # Run container command
        $containerScript = "cd $containerWorkdir && $containerCmd"
        $execFlags = "-i" #if ($watchMode -eq 1) { "-i" } else { "-it" }
        docker exec $execFlags $containerId bash -lc $containerScript
        
        return $LASTEXITCODE
    }
}

function Stop-Pipeline {
    Write-Log "Stop-Pipeline"
    if ($global:pipelineJob) {
        Write-Log "Stopping active build pipeline (Job ID: $($global:pipelineJob.Id))"
        Stop-Job $global:pipelineJob -ErrorAction SilentlyContinue
        Remove-Job $global:pipelineJob -ErrorAction SilentlyContinue
        $global:pipelineJob = $null
    }
}

function Cancel-ScheduledRestart {
    Write-Log "Cancel-ScheduledRestart"
    if ($global:scheduledTimer) {
        $global:scheduledTimer.Dispose()
        $global:scheduledTimer = $null
    }
}

function Start-Pipeline {
    Stop-Pipeline
    
    if (-not $global:PIPELINE_JOB_SCRIPTBLOCK) {
        $global:PIPELINE_JOB_SCRIPTBLOCK = New-PipelineJobScriptBlock
    }
    
     $job = Start-Job -ScriptBlock $global:PIPELINE_JOB_SCRIPTBLOCK -ArgumentList $global:PROJECT_ROOT, $global:HOST_BUILD_COMMAND, $global:DOCKER_IMAGE, $global:CONTAINER_WORKDIR, $global:CONTAINER_COMMAND, $global:CONTAINER_PRE_COMMAND, $global:WATCH_MODE, $global:CODE_ONLY, $global:GAME_NAME, $global:CONTAINER_GAME
    
    $global:pipelineJob = $job
    Write-Log "Pipeline started (Job ID: $($job.Id))"
    
    # Monitor job completion asynchronously
    $null = Register-ObjectEvent -InputObject $job -EventName StateChanged -Action {
        $job = $event.Sender
        if ($job.State -eq "Completed" -or $job.State -eq "Failed") {
            $result = Receive-Job $job -ErrorAction SilentlyContinue
            Remove-Job $job -ErrorAction SilentlyContinue
            $state=$job.State 
            if ($state -eq "Failed") {
                Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Pipeline exited with errors"
            }
            if ($state -eq "Completed") {
                Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Pipeline Completed"
            }
            $global:pipelineJob = $null
        }
    }
}

function Schedule-Restart {
    Cancel-ScheduledRestart
    
    if (-not $global:PIPELINE_JOB_SCRIPTBLOCK) {
        $global:PIPELINE_JOB_SCRIPTBLOCK = New-PipelineJobScriptBlock 
    }
    
    # Create a scriptblock that will execute the pipeline
    $pipelineScript = {
        $global:scheduledTimer = $null
        
        # Stop any existing pipeline
        if ($global:pipelineJob) {
            Stop-Job $global:pipelineJob -ErrorAction SilentlyContinue
            Remove-Job $global:pipelineJob -ErrorAction SilentlyContinue
            $global:pipelineJob = $null
        }
        
        # Start new pipeline job using the shared scriptblock
        $job = Start-Job -ScriptBlock $global:PIPELINE_JOB_SCRIPTBLOCK -ArgumentList $global:PROJECT_ROOT, $global:HOST_BUILD_COMMAND, $global:DOCKER_IMAGE, $global:CONTAINER_WORKDIR, $global:CONTAINER_COMMAND, $global:CONTAINER_PRE_COMMAND, $global:WATCH_MODE, $global:CODE_ONLY, $global:GAME_NAME, $global:CONTAINER_GAME
        
        $global:pipelineJob = $job
        $timestamp = Get-Date -Format "HH:mm:ss"
        Write-Host "[$timestamp] Pipeline started (Job ID: $($job.Id))"
        
        # Monitor job completion
        $null = Register-ObjectEvent -InputObject $job -EventName StateChanged -Action {
            $job = $event.Sender
            if ($job.State -eq "Completed" -or $job.State -eq "Failed") {
                $result = Receive-Job $job -ErrorAction SilentlyContinue
                Remove-Job $job -ErrorAction SilentlyContinue
            }
        }
    }
    
    $global:scheduledTimer = New-Object System.Timers.Timer
    $global:scheduledTimer.Interval = $global:DEBOUNCE_SECONDS * 1000
    $global:scheduledTimer.AutoReset = $false
    $global:scheduledTimer.Add_Elapsed($pipelineScript)
    $global:scheduledTimer.Start()
    
    Write-Log "Restart scheduled after $($global:DEBOUNCE_SECONDS)s debounce"
}

function Start-FileWatchers {
    Resolve-WatchPaths
    
    Write-Log "Watching for changes (debounce $($global:DEBOUNCE_SECONDS)s). Excluding regex: $($global:WATCH_EXCLUDE_REGEX)"
    if ($global:CODE_ONLY -eq 1) {
        Write-Log "Code-only mode: enabled (skipping assets and CSS)"
    }
    foreach ($path in $global:WATCH_PATHS) {
        Write-Log "  • $path"
    }
     
    Start-Pipeline
    
    foreach ($watchPath in $global:WATCH_PATHS) {
        if (-not (Test-Path $watchPath)) {
            Write-Warning "Watch path does not exist: $watchPath"
            continue
        }
        
        $watcher = New-Object System.IO.FileSystemWatcher
        $watcher.Path = if ((Test-Path $watchPath -PathType Leaf)) { 
            Split-Path $watchPath -Parent 
        } else { 
            $watchPath 
        } 
        
        if ((Test-Path $watchPath -PathType Leaf)) {
            $watcher.Filter = Split-Path $watchPath -Leaf
        } else {
            $watcher.IncludeSubdirectories = $true
        }
        
        $watcher.NotifyFilter = [System.IO.NotifyFilters]::FileName -bor 
                                [System.IO.NotifyFilters]::DirectoryName -bor 
                                [System.IO.NotifyFilters]::LastWrite
        
        $action = {
            param($sender, $e)
            $path = $e.FullPath
            $changeType = $e.ChangeType
            
            # Access script-level function via Get-Variable
            $shouldExclude = & (Get-Item function:Test-ShouldExclude) -Path $path
            if ($shouldExclude) {
                return
            }
            
            $logFunc = Get-Item function:Write-Log 
            & $logFunc "Change detected ($changeType): $path"
            
            $stopFunc = Get-Item function:Stop-Pipeline
            & $stopFunc
            
            $scheduleFunc = Get-Item function:Schedule-Restart
            & $scheduleFunc
        }
        

        # Create action scriptblock - use script scope variables
        $actionScript = {
            param($sender, $e)
            $path = $e.FullPath
            $changeType = $e.ChangeType
            
            # Check exclusion using script scope
            $excludeRegex = $global:WATCH_EXCLUDE_REGEX
            if ($excludeRegex -and $path -match $excludeRegex) {
                return
            }
            
            # Log and trigger restart using script scope functions
            $timestamp = Get-Date -Format "HH:mm:ss"
            Write-Host "[$timestamp] Change detected ($changeType): $path"
            
            # 
            if ($global:pipelineJob) {
                Stop-Job $global:pipelineJob -ErrorAction SilentlyContinue
                Remove-Job $global:pipelineJob -ErrorAction SilentlyContinue
                $global:pipelineJob = $null
            }
            
            # Cancel scheduled restart
            if ($global:scheduledTimer) {
                $global:scheduledTimer.Dispose() 
                $global:scheduledTimer = $null
            }
            
            # Schedule new restart - use the shared scriptblock
            if ($global:scheduledTimer) { 
                $global:scheduledTimer.Dispose()
                $global:scheduledTimer = $null
            }
            
            $debounceMs = $global:DEBOUNCE_SECONDS * 1000
            $pipelineScript = {
                $global:scheduledTimer = $null
                
                if ($global:pipelineJob) {
                    Stop-Job $global:pipelineJob -ErrorAction SilentlyContinue
                    Remove-Job $global:pipelineJob -ErrorAction SilentlyContinue
                    $global:pipelineJob = $null
                }
                
                # Use the shared pipeline job scriptblock
                if (-not $global:PIPELINE_JOB_SCRIPTBLOCK) {
                    $gameName = $global:GAME_NAME
                    $hsGameDir = $global:CONTAINER_GAME

                    # Fallback: create inline if not available
                    $global:PIPELINE_JOB_SCRIPTBLOCK = {
                        param($projectRoot, $buildCmd, $dockerImage, $containerWorkdir, $containerCmd, $containerPreCmd, $watchMode, $codeOnly, $gameName, $hsGameDir)
                        Set-Location $projectRoot
                        if ($codeOnly -eq 1) {
                            if ($buildCmd -match '^bun run build-hacksaw-(dev|staging|prod)$') {
                                $envMatch = $matches[1]
                                $buildCmd = "node ./lib/hacksaw/tools/build-hacksaw.js --gameName=$gameName --hacksawGameDir=$hsGameDir --env=$envMatch --code-only"
                            } elseif ($buildCmd -like "*build-hacksaw.js*") {
                                $buildCmd = "$buildCmd --code-only"
                            } else {
                                $buildCmd = "$buildCmd --code-only"
                            }
                        }
                        try {
                            Invoke-Expression $buildCmd 2>&1 | Out-String
                            if ($LASTEXITCODE -ne 0 -and $LASTEXITCODE -ne $null) { return 1 }
                        } catch {
                            Write-Error "Build failed: $_"
                            return 1
                        }
                        $containerId = docker ps --filter "ancestor=$dockerImage" --format "{{.ID}}" | Select-Object -First 1
                        if (-not $containerId) {
                            Write-Error "No running container found"
                            return 1
                        }
                        if ($containerPreCmd) {
                            $preScript = "cd $containerWorkdir && $containerPreCmd"
                            docker exec -i $containerId bash -lc $preScript 2>&1 | Out-Null
                        }
                        $containerScript = "cd $containerWorkdir && $containerCmd"
                        $execFlags = if ($watchMode -eq 1) { "-i" } else { "-it" }
                        docker exec $execFlags $containerId bash -lc $containerScript
                        return $LASTEXITCODE
                    }
                }
                
                $job = Start-Job -ScriptBlock $global:PIPELINE_JOB_SCRIPTBLOCK -ArgumentList $global:PROJECT_ROOT, $global:HOST_BUILD_COMMAND, $global:DOCKER_IMAGE, $global:CONTAINER_WORKDIR, $global:CONTAINER_COMMAND, $global:CONTAINER_PRE_COMMAND, $global:WATCH_MODE, $global:CODE_ONLY, $global:GAME_NAME, $global:CONTAINER_GAME
                
                $global:pipelineJob = $job
                $timestamp = Get-Date -Format "HH:mm:ss"
                Write-Host "[$timestamp] Pipeline started (Job ID: $($job.Id))"
                
                $null = Register-ObjectEvent -InputObject $job -EventName StateChanged -Action {
                    $job = $event.Sender
                    if ($job.State -eq "Completed" -or $job.State -eq "Failed") {
                        $result = Receive-Job $job -ErrorAction SilentlyContinue
                        Remove-Job $job -ErrorAction SilentlyContinue
                        $state=$job.State
                        if ($state -eq "Failed") {
                            Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Pipeline exited with errors"
                        }
                        if ($state -eq "Completed") {
                            Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Pipeline Completed"
                        }
                    }
                } 
            } 
             
            $global:scheduledTimer = New-Object System.Timers.Timer
            $global:scheduledTimer.Interval = $debounceMs
            $global:scheduledTimer.AutoReset = $false
            $global:scheduledTimer.Start()

            Register-ObjectEvent -inputObject $global:scheduledTimer -eventName Elapsed -Action $pipelineScript

        } 
  
         
        Register-ObjectEvent -InputObject $watcher -EventName "Changed" -Action $actionScript | Out-Null
        Register-ObjectEvent -InputObject $watcher -EventName "Created" -Action $actionScript | Out-Null
        Register-ObjectEvent -InputObject $watcher -EventName "Deleted" -Action $actionScript | Out-Null
        Register-ObjectEvent -InputObject $watcher -EventName "Renamed" -Action $actionScript | Out-Null 
            
        $watcher.EnableRaisingEvents = $true
        $global:watchers += $watcher    
    } 
    
    Write-Log "File watchers started. Press Ctrl+C to stop." 
    
    try { 
        # Keep script running 
        while ($true) {
            Start-Sleep -Seconds 1
        }
    } finally {
        Cleanup
    }
}

function Cleanup {
    Write-Log "Cleaning up..."
    Cancel-ScheduledRestart
    Stop-Pipeline
    
    foreach ($watcher in $global:watchers) {
        $watcher.EnableRaisingEvents = $false
        $watcher.Dispose()
    }
    $global:watchers = @()
    
    if ($global:WATCH_MODE -eq 1) {
        Write-Log "Watcher stopped"
    }
}

function Invoke-Once {
    if (-not (Invoke-PipelineInstance)) {
        exit 1
    }
}
 
# Main execution
Parse-Arguments

# Initialize the pipeline job scriptblock
$global:PIPELINE_JOB_SCRIPTBLOCK = New-PipelineJobScriptBlock

# Set up cleanup handler
Register-EngineEvent PowerShell.Exiting -Action { Cleanup } | Out-Null

if ($global:WATCH_MODE -eq 1) {
    Start-FileWatchers
} else {
    Start-Pipeline
    try { 
        # Keep script running 
        while ($global:pipelineJob) {
            Start-Sleep -Seconds 1
        }
    } finally {
        Cleanup
    }
}


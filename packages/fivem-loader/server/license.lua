local json = json

local function log(msg)
  if Config.Debug then
    print('[LojaFiveM] ' .. msg)
  end
end

local function get_server_info()
  return {
    cfxLicense = GetConvar('sv_licenseKey', ''),
    serverIp = GetConvar('sv_listingIpOverride', GetConvar('sv_endpoint', '')),
    resourceName = GetCurrentResourceName(),
    clientVersion = GetResourceMetadata(GetCurrentResourceName(), 'version', 0) or '0.0.0',
    nonce = tostring(math.random(100000, 999999)) .. tostring(os.time()),
  }
end

local function save_cache(data)
  -- TODO: implement AES-encrypted local cache
  log('Cache saved')
end

local function load_cache()
  -- TODO: implement cache loading
  return nil
end

local function validate(callback)
  local info = get_server_info()
  local payload = json.encode({
    licenseKey = Config.LicenseKey,
    cfxLicense = info.cfxLicense,
    serverIp = info.serverIp,
    resourceName = info.resourceName,
    clientVersion = info.clientVersion,
    nonce = info.nonce,
  })

  PerformHttpRequest(Config.ApiUrl, function(statusCode, responseText, headers)
    if statusCode == 200 then
      local data = json.decode(responseText)
      if data.valid then
        save_cache(data)
        callback(true, data)
      else
        callback(false, data)
      end
    else
      local cached = load_cache()
      if cached then
        log('API unreachable, using cache')
        callback(true, cached)
      else
        callback(false, { message = 'API unreachable and no cache' })
      end
    end
  end, 'POST', payload, { ['Content-Type'] = 'application/json' })
end

CreateThread(function()
  if Config.LicenseKey == '' then
    print('[LojaFiveM] ERROR: No license key configured. Set lojafivem_license_key in server.cfg')
    StopResource(GetCurrentResourceName())
    return
  end

  validate(function(valid, data)
    if valid then
      print('[LojaFiveM] License validated successfully')
      local info = get_server_info()
      if data.latestVersion and data.latestVersion ~= info.clientVersion then
        print('[LojaFiveM] Update available: ' .. data.latestVersion)
      end
    else
      print('[LojaFiveM] License validation failed: ' .. (data.message or 'Unknown error'))
      StopResource(GetCurrentResourceName())
    end
  end)
end)

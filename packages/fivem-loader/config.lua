Config = {}
Config.ApiUrl = 'https://southamerica-east1-loja-fivem.cloudfunctions.net/validateLicense'
Config.LicenseKey = GetConvar('lojafivem_license_key', '')
Config.CacheTTL = 72 -- hours
Config.RetryInterval = 300 -- seconds (5 min)
Config.Debug = false

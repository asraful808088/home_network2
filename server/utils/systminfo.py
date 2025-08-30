import wmi

def get_ram_summary():
    w = wmi.WMI()
    total_memory_gb = 0
    speeds = []
    volts = []
    for mem in w.Win32_PhysicalMemory():
        total_memory_gb += int(mem.Capacity)
        speeds.append(int(mem.Speed) if mem.Speed else 0)
        volts.append(int(mem.ConfiguredVoltage) / 1000 if mem.ConfiguredVoltage else 0)
    total_memory_gb /= (1024 ** 3)  
    return [round(total_memory_gb, 2), speeds, volts]





def get_cpu_info():
    c = wmi.WMI()
    for cpu in c.Win32_Processor():
        name = cpu.Name.strip()
        speed_ghz = round(float(cpu.MaxClockSpeed) / 1000, 1)  # MHz → GHz
        cores = cpu.NumberOfCores
        threads = cpu.NumberOfLogicalProcessors
        
        return {
            "name": name,
            "speed": f"{speed_ghz} Ghz",
            "cores": cores,
            "threads": threads
        }



def _bytes_to_gb(b):
    return round(int(b) / (1024 ** 3), 2)

def get_storage_totals():
  
    ssd_gb = 0.0
    hdd_gb = 0.0

    try:
        storage = wmi.WMI(namespace=r"root\Microsoft\Windows\Storage")
        for d in storage.MSFT_PhysicalDisk():
            size_gb = _bytes_to_gb(d.Size)
            media = int(getattr(d, 'MediaType', 0) or 0)   # 3=HDD, 4=SSD
            bus   = int(getattr(d, 'BusType', 0) or 0)     # 17=NVMe
            name  = (getattr(d, 'FriendlyName', '') or '').upper()

            if media == 4 or bus == 17 or any(tag in name for tag in ('NVME', 'M.2', 'SSD')):
                ssd_gb += size_gb
            elif media == 3:
                hdd_gb += size_gb
            else:
                if any(tag in name for tag in ('NVME', 'M.2', 'SSD')):
                    ssd_gb += size_gb
                else:
                    hdd_gb += size_gb

        return {"total_hdd_gb": round(hdd_gb, 2), "total_ssd_gb": round(ssd_gb, 2)}
    except Exception:
        pass

    c = wmi.WMI()
    for disk in c.Win32_DiskDrive():
        size_gb = _bytes_to_gb(disk.Size)
        model = (getattr(disk, 'Model', '') or '').upper()
        media = (getattr(disk, 'MediaType', '') or '').upper()
        iface = (getattr(disk, 'InterfaceType', '') or '').upper()

        is_ssd = False
        if 'SSD' in model or 'SSD' in media:
            is_ssd = True
        if 'NVME' in model or 'NVME' in iface:
            is_ssd = True
        if 'M.2' in model or 'M2' in model.replace('.', ''):
            is_ssd = True

        rot = getattr(disk, 'RotationRate', None)
        try:
            if rot is not None and int(rot) == 0:
                is_ssd = True
        except Exception:
            pass

        if is_ssd:
            ssd_gb += size_gb
        else:
            hdd_gb += size_gb

    return {"total_hdd_gb": round(hdd_gb, 2), "total_ssd_gb": round(ssd_gb, 2)}



# def _bytes_to_gb(b):
#     try:
#         return round(int(b) / (1024**3), 2)
#     except:
#         return 0.0

def get_disk_summary_auto():
    c = wmi.WMI()

    disk_types = {}
    for disk in c.Win32_DiskDrive():
        media = (getattr(disk, 'MediaType', '') or '').upper()
        bus = int(getattr(disk, 'BusType', 0) or 0)
        name = (getattr(disk, 'Model', '') or '').upper()
        rot = getattr(disk, 'RotationRate', None)
        is_ssd = False

        if media == "SSD" or bus == 17 or any(tag in name for tag in ['NVME','M.2','SSD']):
            is_ssd = True
        try:
            if rot is not None and int(rot) == 0:
                is_ssd = True
        except:
            pass

        disk_types[disk.DeviceID] = 'SSD' if is_ssd else 'HDD'

    partition_map = {}
    for assoc in c.Win32_DiskDriveToDiskPartition():
        disk_id = assoc.Antecedent.DeviceID
        part_id = assoc.Dependent.DeviceID
        partition_map[part_id] = disk_types.get(disk_id, 'HDD')

    total_disk = total_free = total_ssd = free_ssd = total_hdd = free_hdd = 0.0
    for ld in c.Win32_LogicalDisk(DriveType=3): 
        try:
            size_gb = _bytes_to_gb(ld.Size)
            free_gb = _bytes_to_gb(ld.FreeSpace)
        except:
            continue

        total_disk += size_gb
        total_free += free_gb

        disk_type = partition_map.get(ld.DeviceID, 'HDD')
        if disk_type == 'SSD':
            total_ssd += size_gb
            free_ssd += free_gb
        else:
            total_hdd += size_gb
            free_hdd += free_gb

    return {
        "total_disk_gb": round(total_disk,2),
        "total_free_gb": round(total_free,2),
        "total_ssd_gb": round(total_ssd,2),
        "total_ssd_free_gb": round(free_ssd,2),
        "total_hdd_gb": round(total_hdd,2),
        "total_hdd_free_gb": round(free_hdd,2)
    }



def get_usage_info():
    c = wmi.WMI()

    cpu_load = None
    for cpu in c.Win32_Processor():
        cpu_load = cpu.LoadPercentage 
        break

    for os in c.Win32_OperatingSystem():
        total_ram_gb = round(int(os.TotalVisibleMemorySize) / (1024 ** 2), 2)  # KB → GB
        free_ram_gb = round(int(os.FreePhysicalMemory) / (1024 ** 2), 2)       # KB → GB
        used_ram_gb = round(total_ram_gb - free_ram_gb, 2)
        ram_usage_percent = round((used_ram_gb / total_ram_gb) * 100, 2)

        return {
            "cpu_usage_percent": cpu_load,
            "ram_usage": {
                "total_gb": total_ram_gb,
                "used_gb": used_ram_gb,
                "free_gb": free_ram_gb,
                "usage_percent": ram_usage_percent
            }
        }

import psutil
import wmi
import platform



def get_os_info():
    c = wmi.WMI()
    os = c.Win32_OperatingSystem()[0]
    os_name = os.Caption
    os_arch = os.OSArchitecture
    os_version = os.Version
    return {
        "os_name": os_name,
        "os_architecture": os_arch,
        "os_version": os_version
    }


get_os_info()




from datetime import datetime








def compare_time_with_now(time_str):
    given_time = datetime.strptime(time_str, "%H:%M:%S").time()
    
    now = datetime.now()
    today_given_datetime = datetime.combine(now.date(), given_time)
    
    if today_given_datetime > now:
        today_given_datetime = today_given_datetime.replace(day=now.day - 1)
    
    duration = now - today_given_datetime
    
    hours, remainder = divmod(int(duration.total_seconds()), 3600)
    minutes, seconds = divmod(remainder, 60)
    
    return f"{hours:02}:{minutes:02}:{seconds:02}"



import socket
import os
import psutil



def get_startup_info(version="1.0.0", environment="development"):
    import datetime
    now = datetime.datetime.now()

    def format_datetime(dt):
        day = dt.day
        month = dt.month
        year = dt.year % 100
        hour = dt.hour
        minute = dt.minute
        second = dt.second
        ampm = 'pm' if hour >= 12 else 'am'
        hour = hour % 12 or 12
        return f"{day}.{month}.{year} - {hour:02}:{minute:02}:{second:02}{ampm}"

    boot_timestamp = psutil.boot_time()
    boot_time = datetime.datetime.fromtimestamp(boot_timestamp)
    uptime = now - boot_time

    return {
        "timestamp": now.timestamp(),
        "formatted_time": format_datetime(now),
        "version": version,
        "environment": environment,
        "hostname": socket.gethostname(),
        "pid": os.getpid(),
        "boot_time": format_datetime(boot_time),
        "uptime": str(uptime).split('.')[0],
        "duration":compare_time_with_now(str(uptime).split('.')[0])
    }




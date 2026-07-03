import { useState } from "react";
import { Flashlight, Moon, Settings as SettingsIcon, ShieldCheck, Vibrate, Volume2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { RADIUS_OPTIONS, type RadiusOption } from "@/lib/geo";
import { loadSettings, saveSettings, type AppSettings } from "@/lib/storage";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  const update = (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
    if (patch.darkMode !== undefined) {
      document.documentElement.classList.toggle("dark", patch.darkMode);
    }
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
      <h1 className="flex items-center gap-2 text-xl font-bold" data-testid="text-settings-title">
        <SettingsIcon className="h-5 w-5" /> Settings
      </h1>

      <Card className="flex flex-col gap-6 p-5">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label className="flex items-center gap-2 text-sm font-semibold">
              <Volume2 className="h-4 w-4" /> Alarm volume
            </Label>
            <span className="text-sm font-mono text-muted-foreground" data-testid="text-volume-value">
              {Math.round(settings.alarmVolume * 100)}%
            </span>
          </div>
          <Slider
            value={[settings.alarmVolume * 100]}
            onValueChange={([v]) => update({ alarmVolume: (v ?? 0) / 100 })}
            max={100}
            step={5}
            data-testid="slider-volume"
          />
        </div>

        <div>
          <Label className="mb-2 block text-sm font-semibold">Default radius</Label>
          <RadioGroup
            value={String(settings.defaultRadius)}
            onValueChange={(v) => update({ defaultRadius: Number(v) as RadiusOption })}
            className="grid grid-cols-5 gap-2"
            data-testid="group-default-radius"
          >
            {RADIUS_OPTIONS.map((r) => (
              <div key={r}>
                <RadioGroupItem value={String(r)} id={`default-radius-${r}`} className="peer sr-only" />
                <Label
                  htmlFor={`default-radius-${r}`}
                  className="flex h-10 cursor-pointer items-center justify-center rounded-md border border-input text-xs font-semibold peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground"
                >
                  {r}m
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      </Card>

      <Card className="flex flex-col divide-y divide-border p-0">
        <SettingRow
          icon={<Moon className="h-4 w-4" />}
          label="Dark mode"
          description="Switch between the caution-yellow light theme and the black theme"
          checked={settings.darkMode}
          onCheckedChange={(v) => update({ darkMode: v })}
          testId="switch-dark-mode"
        />
        <SettingRow
          icon={<ShieldCheck className="h-4 w-4" />}
          label="Auto fullscreen on alert"
          description="Automatically enter fullscreen when the alarm triggers"
          checked={settings.autoFullscreen}
          onCheckedChange={(v) => update({ autoFullscreen: v })}
          testId="switch-auto-fullscreen"
        />
        <SettingRow
          icon={<ShieldCheck className="h-4 w-4" />}
          label="Keep screen awake"
          description="Prevent the screen from sleeping while monitoring"
          checked={settings.keepScreenAwake}
          onCheckedChange={(v) => update({ keepScreenAwake: v })}
          testId="switch-keep-awake"
        />
        <SettingRow
          icon={<Flashlight className="h-4 w-4" />}
          label="Flashlight on alert"
          description="Blink the camera flash when supported by your device"
          checked={settings.flashlightEnabled}
          onCheckedChange={(v) => update({ flashlightEnabled: v })}
          testId="switch-flashlight"
        />
        <SettingRow
          icon={<Vibrate className="h-4 w-4" />}
          label="Vibration on alert"
          description="Continuous vibration pattern while the alarm is active"
          checked={settings.vibrationEnabled}
          onCheckedChange={(v) => update({ vibrationEnabled: v })}
          testId="switch-vibration"
        />
      </Card>

      <Card className="p-5">
        <h2 className="mb-1 text-sm font-semibold">Battery optimization</h2>
        <p className="text-sm text-muted-foreground">
          For reliable alerts, disable battery optimization for this browser tab/app in your phone's system settings
          (Settings &rarr; Apps &rarr; Battery). Background monitoring in a browser tab is limited by the OS —
          keep this tab open and the screen awake for the most reliable results.
        </p>
      </Card>
    </div>
  );
}

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  testId: string;
}

function SettingRow({ icon, label, description, checked, onCheckedChange, testId }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 text-primary">{icon}</div>
        <div>
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} data-testid={testId} />
    </div>
  );
}

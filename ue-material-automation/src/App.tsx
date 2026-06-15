/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GeneratorSettings } from './types';
import { generateUEPythonScript } from './utils/scriptGenerator';
import { generateStandaloneHTML } from './utils/standaloneExporter';
import SettingsForm from './components/SettingsForm';
import ScriptViewer from './components/ScriptViewer';
import UnrealSimulator from './components/UnrealSimulator';
import TutorialGuide from './components/TutorialGuide';
import { Cpu, ShieldCheck, Download } from 'lucide-react';

export default function App() {
  const [settings, setSettings] = useState<GeneratorSettings>({
    masterMaterialPath: '/Game/Materials/M_MasterMaterial',
    saveFolder: '/Game/MaterialInstances',
    primaryTextureDir: '/Game/Textures/Primary',
    backupTextureDir: '/Game/Textures/Backup',
    ignoreTrailingOne: true,
    baseColorParam: 'BaseColor',
    normalParam: 'Normal',
    pbrParam: 'PBR',
    normalSuffix: '_n',
    pbrSuffix: '_s',
    stripPrefixes: 'MI_N_, M_, MI_MC_, MI_, MC_, MAT_',
    addInstancePrefix: 'MI_',
    backupMasterMaterialPath: '/Game/Materials/M_BackupMaterial',
    fallbackPrefix: 'MI_N_',
    useFallbackMaterial: true,
    enableNormal: true,
    enablePBR: true,
    customSlots: [
      { id: 'slot_emissive', name: '自发光 (Emissive)', paramName: 'EmissiveColor', suffix: '_e', enabled: false },
    ],
    matchSource: 'material',
  });

  const [isSimulating, setIsSimulating] = useState(false);

  // Generate python code dynamically based on current configuration
  const pythonScript = generateUEPythonScript(settings);

  // Auto-trigger simulation run inside UnrealSimulator component
  const handleOpenSimulation = () => {
    setIsSimulating(true);
  };

  // Generate and export full standalone web app container
  const handleDownloadOfflineHTML = () => {
    const htmlContent = generateStandaloneHTML(settings);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'UE_Material_Automator_Offline.html';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#111111] text-[#CCCCCC] flex flex-col font-sans antialiased selection:bg-[#E18E2D]/20 selection:text-white">
      
      {/* Visual Workspace Hero Header */}
      <header className="bg-[#1e1e1e] border-b border-[#2a2a2a] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#E18E2D] flex items-center justify-center rounded shadow-lg shadow-[#E18E2D]/10">
              <span className="text-black font-black text-xl leading-none">U</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-white uppercase flex items-center">
                  Unreal 5.7 Material Automator
                  <span className="text-[#E18E2D] font-mono text-[9px] ml-2.5 bg-[#E18E2D]/10 px-1.5 py-0.5 rounded border border-[#E18E2D]/20">v1.0.4-STABLE</span>
                </h1>
              </div>
              <p className="text-[10px] text-[#888888]">
                虚幻引擎后期自动化材质管线构建工具：自定义配配规则、材质球清洗与多库级串接
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 text-[10px] uppercase tracking-wider text-[#888888]">
            <span className="px-2.5 py-1 bg-[#0a0a0a] border border-[#2a2a2a] rounded font-mono">
              Engine: UE 5.0 - 5.7+
            </span>
            <span className="px-2.5 py-1 bg-[#0a0a0a] border border-[#2a2a2a] rounded font-mono text-[#E18E2D]">
              Active: Profile Custom
            </span>
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 min-h-0">
        
        {/* Intro Alert */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#E18E2D]/10 to-transparent border border-[#E18E2D]/30 text-white rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <span className="inline-block text-[10px] font-bold bg-[#E18E2D] text-black uppercase tracking-wider px-2 py-0.5 rounded font-mono leading-none">
              Pipeline Blueprint
            </span>
            <p className="text-xs sm:text-sm text-[#CCCCCC] leading-relaxed">
              在虚幻编辑器中使用本 Python 自动化脚本，可以让您一键搞定模型材质分配，免受逐个指认材质实例与拉入贴图的重复繁琐劳动！
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleDownloadOfflineHTML}
              className="bg-[#222222] hover:bg-[#333333] border border-[#444444] text-white font-semibold text-xs px-5 py-2.5 rounded transition-all active:scale-95 uppercase tracking-wider flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5 text-[#E18E2D]" />
              下载本地独立离线版 (.html)
            </button>
            <button
              onClick={handleOpenSimulation}
              className="bg-[#E18E2D] hover:bg-[#ffaa44] text-black font-semibold text-xs px-5 py-2.5 rounded transition-all active:scale-95 uppercase tracking-wider"
            >
              立即预实验 (Dry-Run)
            </button>
          </div>
        </div>

        {/* Core Config & Code Area (First Bento row) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Settings inputs column */}
          <div className="lg:col-span-5 h-[680px]">
            <SettingsForm settings={settings} onChange={setSettings} />
          </div>

          {/* Generated Python code rendering column */}
          <div className="lg:col-span-7 h-[680px]">
            <ScriptViewer
              code={pythonScript}
              onRunSimulation={handleOpenSimulation}
              isSimulating={isSimulating}
            />
          </div>
        </div>

        {/* Simulation Output Area (Second Bento row) */}
        <div>
          <UnrealSimulator
            settings={settings}
            isSimulating={isSimulating}
            setIsSimulating={setIsSimulating}
          />
        </div>

        {/* Tutorial Guide Section (Third Bento row) */}
        <div>
          <TutorialGuide />
        </div>

      </main>

      {/* Footer Info */}
      <footer className="bg-[#1e1e1e] border-t border-[#2a2a2a] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between text-xs text-[#555555] gap-3">
          <span>© 100% Client-side. Designed for Epic Games Unreal Engine.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-[#E18E2D] transition-colors">脚本协议文档</a>
            <span>•</span>
            <a href="#" className="hover:text-[#E18E2D] transition-colors">UE5.7 API 兼容检测</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

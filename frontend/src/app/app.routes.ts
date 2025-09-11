import { Routes } from '@angular/router';
import { AgentOrchestratorComponent } from './component/agent-orchestrator/agent-orchestrator.component';

export const routes: Routes = [

    { 
        path: 'cleanup-assistant', 
        component: AgentOrchestratorComponent,
        data: {
            apiBaseUrl: 'http://ai01.fis-asp.de:10031/api/cleanup-assistant',
            agentType: 'cleanup-assistant',
            allowToolControl: false
        }
    },
    { 
        path: '**', 
        redirectTo: '/cleanup-assistant',
        pathMatch: 'full'
    }
];

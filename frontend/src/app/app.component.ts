import {Component, inject} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {NavigationComponent} from './component/navigation/navigation.component';
import {HeaderComponent} from './component/header/header.component';
import {NavigationService} from './services/navigation.service';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, NavigationComponent, HeaderComponent],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'ai-demo-suite';


  constructor(private navService: NavigationService) {

  }
}

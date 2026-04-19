class Start extends Scene {
    create() {
        this.engine.setTitle(this.engine.storyData.Title); // TODO: replace this text using this.engine.storyData to find the story title
        this.engine.state = {};
        if (this.engine.storyData.Variables) {
            for (let name in this.engine.storyData.Variables) {
                this.engine.state[name] = this.engine.storyData.Variables[name];
            }
        }
        if (this.engine.storyData.Intro) {
            this.engine.show(this.engine.storyData.Intro);
        }
        this.engine.addChoice("Begin the story");
    }

    handleChoice() {
        this.engine.gotoScene(Location, this.engine.storyData.InitialLocation); // TODO: replace this text by the initial location of the story
    }
}

class Location extends Scene {
    create(key) {
        this.key = key;
        let locationData = this.engine.storyData.Locations[key]; // TODO: use `key` to get the data object for the current story location
        this.engine.show(locationData.Body); // TODO: replace this text by the Body of the location data

        if (locationData.Actions) {
            for (let action of locationData.Actions) {
                if (!this.engine.state[action.Sets]) {
                    this.engine.addChoice(action.Text, {action: action});
                }
            }
        }

        if (locationData.Choices) { // TODO: check if the location has any Choices
            for (let choice of locationData.Choices) { // TODO: loop over the location's Choices
                if (choice.Requires && !this.engine.state[choice.Requires]) {
                    this.engine.addChoice(choice.Text + " (locked)", {locked: choice});
                } else {
                    this.engine.addChoice(choice.Text, choice); // TODO: use the Text of the choice
                    // TODO: add a useful second argument to addChoice so that the current code of handleChoice below works
                }
            }
        } else {
            this.engine.addChoice("The end.")
        }
    }

    handleChoice(choice) {
        if (choice) {
            if (choice.action) {
                this.engine.show("&gt; " + choice.action.Text);
                this.engine.state[choice.action.Sets] = true;
                if (choice.action.Message) {
                    this.engine.show(choice.action.Message);
                }
                this.engine.gotoScene(Location, this.key);
            } else if (choice.locked) {
                this.engine.show("&gt; " + choice.locked.Text);
                this.engine.show(choice.locked.LockedMessage);
                this.engine.gotoScene(Location, this.key);
            } else {
                this.engine.show("&gt; "+choice.Text);
                let nextData = this.engine.storyData.Locations[choice.Target];
                if (nextData.Scene === "Radio") {
                    this.engine.gotoScene(Radio, choice.Target);
                } else {
                    this.engine.gotoScene(Location, choice.Target);
                }
            }
        } else {
            this.engine.gotoScene(End);
        }
    }
}

class Radio extends Location {
    create(key) {
        this.key = key;
        let locationData = this.engine.storyData.Locations[key];
        if (this.engine.state.radioOn === undefined) {
            this.engine.state.radioOn = false;
            this.engine.state.radioIndex = 0;
        }
        this.engine.show(locationData.Body);

        if (this.engine.state.radioOn) {
            let msg = locationData.Transmissions[this.engine.state.radioIndex % locationData.Transmissions.length];
            this.engine.show("The radio crackles: " + msg);
            this.engine.addChoice("Next transmission", {radio: "next"});
            this.engine.addChoice("Turn the radio off", {radio: "off"});
        } else {
            this.engine.show("The radio is silent.");
            this.engine.addChoice("Turn the radio on", {radio: "on"});
        }

        for (let choice of locationData.Choices) {
            this.engine.addChoice(choice.Text, choice);
        }
    }

    handleChoice(choice) {
        if (choice && choice.radio === "on") {
            this.engine.state.radioOn = true;
            this.engine.gotoScene(Radio, this.key);
        } else if (choice && choice.radio === "off") {
            this.engine.state.radioOn = false;
            this.engine.gotoScene(Radio, this.key);
        } else if (choice && choice.radio === "next") {
            this.engine.state.radioIndex = this.engine.state.radioIndex + 1;
            this.engine.gotoScene(Radio, this.key);
        } else {
            super.handleChoice(choice);
        }
    }
}

class End extends Scene {
    create() {
        this.engine.show("<hr>");
        this.engine.show(this.engine.storyData.Credits);
    }
}

Engine.load(Start, 'myStory.json');
